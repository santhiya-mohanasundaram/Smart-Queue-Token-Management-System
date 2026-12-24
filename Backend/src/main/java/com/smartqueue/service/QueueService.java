package com.smartqueue.service;

import com.smartqueue.dto.QueueDtos.CallNextRequest;
import com.smartqueue.dto.QueueDtos.DepartmentQueueResponse;
import com.smartqueue.dto.TokenDtos.TokenResponse;
import com.smartqueue.entity.*;
import com.smartqueue.entity.enums.CounterStatus;
import com.smartqueue.entity.enums.TokenStatus;
import com.smartqueue.exception.BadRequestException;
import com.smartqueue.exception.ConflictException;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.CounterRepository;
import com.smartqueue.repository.QueueHistoryRepository;
import com.smartqueue.repository.StaffRepository;
import com.smartqueue.repository.TokenRepository;
import com.smartqueue.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class QueueService {

    private final TokenRepository tokenRepository;
    private final QueueHistoryRepository queueHistoryRepository;
    private final CounterRepository counterRepository;
    private final StaffRepository staffRepository;
    private final DepartmentService departmentService;
    private final CounterService counterService;
    private final DoctorService doctorService;
    private final TokenService tokenService;

    @Value("${app.token.default-wait-minutes:10}")
    private int defaultWaitMinutes;

    public QueueService(
            TokenRepository tokenRepository,
            QueueHistoryRepository queueHistoryRepository,
            CounterRepository counterRepository,
            StaffRepository staffRepository,
            DepartmentService departmentService,
            CounterService counterService,
            DoctorService doctorService,
            TokenService tokenService) {
        this.tokenRepository = tokenRepository;
        this.queueHistoryRepository = queueHistoryRepository;
        this.counterRepository = counterRepository;
        this.staffRepository = staffRepository;
        this.departmentService = departmentService;
        this.counterService = counterService;
        this.doctorService = doctorService;
        this.tokenService = tokenService;
    }

    @Transactional(readOnly = true)
    public List<DepartmentQueueResponse> getAllDepartmentQueues(LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        return departmentService.getAllDepartments().stream()
                .map(d -> getDepartmentQueue(d.departmentId(), targetDate))
                .toList();
    }

    @Transactional(readOnly = true)
    public DepartmentQueueResponse getDepartmentQueue(Integer departmentId, LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        Department department = departmentService.findOrThrow(departmentId);
        List<Token> tokens = tokenRepository
                .findByDepartment_DepartmentIdAndTokenDateOrderByQueuePositionAscTokenIdAsc(
                        departmentId, targetDate);

        List<TokenResponse> serving = tokens.stream()
                .filter(t -> t.getTokenStatus() == TokenStatus.SERVING)
                .map(tokenService::toResponse).toList();
        List<TokenResponse> waiting = tokens.stream()
                .filter(t -> t.getTokenStatus() == TokenStatus.WAITING)
                .map(tokenService::toResponse).toList();
        List<TokenResponse> completed = tokens.stream()
                .filter(t -> t.getTokenStatus() == TokenStatus.COMPLETED)
                .map(tokenService::toResponse).toList();
        List<TokenResponse> skipped = tokens.stream()
                .filter(t -> t.getTokenStatus() == TokenStatus.SKIPPED)
                .map(tokenService::toResponse).toList();

        return new DepartmentQueueResponse(
                department.getDepartmentId(),
                department.getDepartmentName(),
                targetDate,
                waiting.size(),
                serving.size(),
                completed.size(),
                skipped.size(),
                serving,
                waiting,
                completed,
                skipped
        );
    }

    @Transactional
    public TokenResponse callNextPatient(CallNextRequest request, UserPrincipal principal) {
        Department department = departmentService.findOrThrow(request.departmentId());
        Counter counter = counterService.findOrThrow(request.counterId());

        if (!counter.getDepartment().getDepartmentId().equals(department.getDepartmentId())) {
            throw new BadRequestException("Counter does not belong to the specified department");
        }
        if (counter.getStatus() == CounterStatus.INACTIVE) {
            throw new BadRequestException("Selected counter is inactive");
        }

        Staff actorStaff = authorizeAndResolveStaff(principal, department.getDepartmentId(), counter.getCounterId());

        // Enforce single active SERVING token per counter
        if (tokenRepository.existsByCounter_CounterIdAndTokenStatus(counter.getCounterId(), TokenStatus.SERVING)) {
            throw new ConflictException("Counter already has an active SERVING token. Complete or skip it first.");
        }

        LocalDate today = LocalDate.now();
        List<Token> waitingTokens = tokenRepository.findEligibleWaitingTokensForUpdate(
                department.getDepartmentId(), today, TokenStatus.WAITING);

        if (waitingTokens.isEmpty()) {
            throw new ResourceNotFoundException("No waiting patients in queue for department: "
                    + department.getDepartmentName());
        }

        Token next = waitingTokens.get(0);
        if (request.doctorId() != null) {
            Doctor doctor = doctorService.findOrThrow(request.doctorId());
            if (!doctor.getDepartment().getDepartmentId().equals(department.getDepartmentId())) {
                throw new BadRequestException("Doctor does not belong to the specified department");
            }
            next.setDoctor(doctor);
        }

        TokenStatus previous = next.getTokenStatus();
        next.setCounter(counter);
        next.setTokenStatus(TokenStatus.SERVING);
        next.setCalledAt(LocalDateTime.now());
        next.setEstimatedWaitingTime(0);
        tokenRepository.save(next);

        counter.setStatus(CounterStatus.BUSY);
        counterRepository.save(counter);

        recordHistory(next, actorStaff, previous, TokenStatus.SERVING);
        recalculateWaitingPositions(department.getDepartmentId(), today);

        return tokenService.toResponse(next);
    }

    @Transactional
    public TokenResponse completeToken(Integer tokenId, UserPrincipal principal) {
        return finishToken(tokenId, TokenStatus.COMPLETED, principal);
    }

    @Transactional
    public TokenResponse skipToken(Integer tokenId, UserPrincipal principal) {
        return finishToken(tokenId, TokenStatus.SKIPPED, principal);
    }

    private TokenResponse finishToken(Integer tokenId, TokenStatus targetStatus, UserPrincipal principal) {
        Token token = tokenRepository.findByIdForUpdate(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException("Token not found with id: " + tokenId));

        if (token.getTokenStatus() != TokenStatus.SERVING) {
            throw new ConflictException("Only a SERVING token can be marked as " + targetStatus
                    + ". Current status: " + token.getTokenStatus());
        }

        Integer counterId = token.getCounter() != null ? token.getCounter().getCounterId() : null;
        Staff actorStaff = authorizeAndResolveStaff(
                principal, token.getDepartment().getDepartmentId(), counterId);

        TokenStatus previous = token.getTokenStatus();
        token.setTokenStatus(targetStatus);
        token.setCompletedAt(LocalDateTime.now());
        token.setEstimatedWaitingTime(0);
        tokenRepository.save(token);

        if (token.getCounter() != null) {
            Counter counter = token.getCounter();
            counter.setStatus(CounterStatus.AVAILABLE);
            counterRepository.save(counter);
        }

        recordHistory(token, actorStaff, previous, targetStatus);
        recalculateWaitingPositions(token.getDepartment().getDepartmentId(), token.getTokenDate());

        return tokenService.toResponse(token);
    }

    private Staff authorizeAndResolveStaff(UserPrincipal principal, Integer departmentId, Integer counterId) {
        if (principal == null) {
            throw new AccessDeniedException("Authentication required");
        }
        Staff staff = staffRepository.findByUser_UserId(principal.getUserId()).orElse(null);
        if ("ADMIN".equalsIgnoreCase(principal.getRole())) {
            return staff;
        }
        if (staff == null) {
            throw new AccessDeniedException("Staff profile is not linked to this account");
        }
        if (!staff.getDepartment().getDepartmentId().equals(departmentId)) {
            throw new AccessDeniedException("Staff can only manage queues in their assigned department");
        }
        if (staff.getCounter() != null && counterId != null
                && !staff.getCounter().getCounterId().equals(counterId)) {
            throw new AccessDeniedException("Staff can only manage their assigned counter queue");
        }
        return staff;
    }

    private void recordHistory(Token token, Staff staff, TokenStatus previous, TokenStatus next) {
        QueueHistory history = new QueueHistory();
        history.setToken(token);
        history.setStaff(staff);
        history.setPreviousStatus(previous);
        history.setNewStatus(next);
        queueHistoryRepository.save(history);
    }

    private void recalculateWaitingPositions(Integer departmentId, LocalDate date) {
        List<Token> waiting = tokenRepository
                .findByDepartment_DepartmentIdAndTokenDateAndTokenStatusOrderByQueuePositionAscTokenIdAsc(
                        departmentId, date, TokenStatus.WAITING);
        int pos = 1;
        for (Token t : waiting) {
            t.setQueuePosition(pos);
            t.setEstimatedWaitingTime(pos * Math.max(1, defaultWaitMinutes));
            pos++;
        }
        tokenRepository.saveAll(waiting);
    }
}
