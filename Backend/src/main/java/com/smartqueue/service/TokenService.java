package com.smartqueue.service;

import com.smartqueue.dto.TokenDtos.CreateTokenRequest;
import com.smartqueue.dto.TokenDtos.QueueHistoryEntry;
import com.smartqueue.dto.TokenDtos.TokenResponse;
import com.smartqueue.dto.TokenDtos.TokenStatusResponse;
import com.smartqueue.entity.*;
import com.smartqueue.entity.enums.AppointmentType;
import com.smartqueue.entity.enums.DepartmentStatus;
import com.smartqueue.entity.enums.ResetType;
import com.smartqueue.entity.enums.TokenStatus;
import com.smartqueue.exception.BadRequestException;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.PatientRepository;
import com.smartqueue.repository.QueueHistoryRepository;
import com.smartqueue.repository.TokenRepository;
import com.smartqueue.repository.TokenSettingRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.WeekFields;
import java.util.List;
import java.util.Locale;

@Service
public class TokenService {

    private final TokenRepository tokenRepository;
    private final TokenSettingRepository tokenSettingRepository;
    private final PatientRepository patientRepository;
    private final QueueHistoryRepository queueHistoryRepository;
    private final DepartmentService departmentService;
    private final DoctorService doctorService;

    @Value("${app.token.separator:}")
    private String tokenSeparator;

    @Value("${app.token.default-wait-minutes:10}")
    private int defaultWaitMinutes;

    public TokenService(
            TokenRepository tokenRepository,
            TokenSettingRepository tokenSettingRepository,
            PatientRepository patientRepository,
            QueueHistoryRepository queueHistoryRepository,
            DepartmentService departmentService,
            DoctorService doctorService) {
        this.tokenRepository = tokenRepository;
        this.tokenSettingRepository = tokenSettingRepository;
        this.patientRepository = patientRepository;
        this.queueHistoryRepository = queueHistoryRepository;
        this.departmentService = departmentService;
        this.doctorService = doctorService;
    }

    /**
     * Generates a unique department-specific token number inside a transaction
     * using a pessimistic row lock on token_settings to prevent duplicate numbers
     * under concurrent registrations.
     */
    @Transactional
    public TokenResponse generateToken(CreateTokenRequest request) {
        Department department = departmentService.findOrThrow(request.departmentId());
        if (department.getStatus() != DepartmentStatus.ACTIVE) {
            throw new BadRequestException("Selected department is currently inactive");
        }

        Patient patient = resolveOrRegisterPatient(request);

        Doctor doctor = null;
        if (request.doctorId() != null) {
            doctor = doctorService.findOrThrow(request.doctorId());
            if (!doctor.getDepartment().getDepartmentId().equals(department.getDepartmentId())) {
                throw new BadRequestException("Selected doctor does not belong to this department");
            }
        }

        LocalDate today = LocalDate.now();
        TokenSetting setting = lockOrCreateTokenSetting(department);

        if (shouldResetCounter(setting, today)) {
            setting.setCurrentNumber(0);
        }

        int nextNumber = setting.getCurrentNumber() + 1;
        String tokenNumber = formatTokenNumber(setting.getTokenPrefix(), nextNumber);
        while (tokenRepository.existsByDepartment_DepartmentIdAndTokenDateAndTokenNumber(
                department.getDepartmentId(), today, tokenNumber)) {
            nextNumber++;
            tokenNumber = formatTokenNumber(setting.getTokenPrefix(), nextNumber);
        }

        setting.setCurrentNumber(nextNumber);
        tokenSettingRepository.save(setting);

        int maxPos = tokenRepository.findMaxWaitingQueuePosition(department.getDepartmentId(), today);
        int queuePosition = maxPos + 1;
        int estimatedWait = (int) (queuePosition * Math.max(1, defaultWaitMinutes));

        Token token = new Token();
        token.setPatient(patient);
        token.setDepartment(department);
        token.setDoctor(doctor);
        token.setTokenNumber(tokenNumber);
        token.setAppointmentType(request.appointmentType() != null
                ? request.appointmentType()
                : AppointmentType.WALK_IN);
        token.setQueuePosition(queuePosition);
        token.setEstimatedWaitingTime(estimatedWait);
        token.setTokenStatus(TokenStatus.WAITING);
        token.setTokenDate(today);

        Token saved = tokenRepository.save(token);

        QueueHistory history = new QueueHistory();
        history.setToken(saved);
        history.setStaff(null);
        history.setPreviousStatus(null);
        history.setNewStatus(TokenStatus.WAITING);
        queueHistoryRepository.save(history);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<TokenResponse> getAllTokens(LocalDate date, Integer departmentId) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        List<Token> tokens = (departmentId != null)
                ? tokenRepository.findByDepartment_DepartmentIdAndTokenDateOrderByQueuePositionAscTokenIdAsc(
                        departmentId, targetDate)
                : tokenRepository.findByTokenDateOrderByDepartment_DepartmentIdAscQueuePositionAscTokenIdAsc(
                        targetDate);
        return tokens.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public TokenResponse getTokenById(Integer id) {
        Token token = tokenRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Token not found with id: " + id));
        return toResponse(token);
    }

    @Transactional(readOnly = true)
    public TokenStatusResponse getTokenStatus(String tokenNumber) {
        Token token = tokenRepository
                .findFirstByTokenNumberIgnoreCaseOrderByTokenDateDescTokenIdDesc(tokenNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Token not found: " + tokenNumber));

        long patientsAhead = 0;
        if (token.getTokenStatus() == TokenStatus.WAITING) {
            patientsAhead = tokenRepository
                    .countByDepartment_DepartmentIdAndTokenDateAndTokenStatusAndQueuePositionLessThan(
                            token.getDepartment().getDepartmentId(),
                            token.getTokenDate(),
                            TokenStatus.WAITING,
                            token.getQueuePosition());
        }

        String currentlyServing = tokenRepository
                .findByDepartment_DepartmentIdAndTokenDateAndTokenStatusOrderByQueuePositionAscTokenIdAsc(
                        token.getDepartment().getDepartmentId(),
                        token.getTokenDate(),
                        TokenStatus.SERVING)
                .stream()
                .map(Token::getTokenNumber)
                .findFirst()
                .orElse(null);

        List<QueueHistoryEntry> historyEntries = queueHistoryRepository
                .findByToken_TokenIdOrderByActionTimeAscHistoryIdAsc(token.getTokenId())
                .stream()
                .map(h -> new QueueHistoryEntry(
                        h.getHistoryId(),
                        h.getPreviousStatus(),
                        h.getNewStatus(),
                        h.getStaff() != null ? h.getStaff().getStaffId() : null,
                        h.getStaff() != null ? h.getStaff().getStaffName() : "System",
                        h.getActionTime()))
                .toList();

        return new TokenStatusResponse(
                token.getTokenId(),
                token.getTokenNumber(),
                token.getPatient().getPatientName(),
                token.getDepartment().getDepartmentId(),
                token.getDepartment().getDepartmentName(),
                token.getDoctor() != null ? token.getDoctor().getDoctorName() : null,
                token.getCounter() != null ? token.getCounter().getCounterName() : null,
                token.getTokenStatus(),
                token.getAppointmentType(),
                token.getQueuePosition(),
                patientsAhead,
                token.getEstimatedWaitingTime(),
                currentlyServing,
                token.getTokenDate(),
                token.getCreatedAt(),
                token.getCalledAt(),
                token.getCompletedAt(),
                historyEntries
        );
    }

    private Patient resolveOrRegisterPatient(CreateTokenRequest request) {
        if (request.patientId() != null) {
            return patientRepository.findById(request.patientId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Patient not found with id: " + request.patientId()));
        }
        if (request.patientName() == null || request.patientName().isBlank()
                || request.mobileNumber() == null || request.mobileNumber().isBlank()) {
            throw new BadRequestException(
                    "Provide either patientId OR both patientName and mobileNumber");
        }
        Patient patient = new Patient();
        patient.setPatientName(request.patientName().trim());
        patient.setMobileNumber(request.mobileNumber().trim());
        return patientRepository.save(patient);
    }

    private TokenSetting lockOrCreateTokenSetting(Department department) {
        return tokenSettingRepository.findByDepartmentIdForUpdate(department.getDepartmentId())
                .orElseGet(() -> {
                    TokenSetting ts = new TokenSetting();
                    ts.setDepartment(department);
                    String letters = department.getDepartmentName().replaceAll("[^A-Za-z]", "").toUpperCase();
                    ts.setTokenPrefix(letters.length() >= 2 ? letters.substring(0, 2) : "T" + department.getDepartmentId());
                    ts.setCurrentNumber(0);
                    ts.setResetType(ResetType.DAILY);
                    return tokenSettingRepository.saveAndFlush(ts);
                });
    }

    boolean shouldResetCounter(TokenSetting setting, LocalDate today) {
        LocalDateTime updatedAt = setting.getUpdatedAt();
        if (updatedAt == null || setting.getResetType() == ResetType.NEVER) {
            return false;
        }
        LocalDate lastUpdatedDate = updatedAt.toLocalDate();
        return switch (setting.getResetType()) {
            case DAILY -> lastUpdatedDate.isBefore(today);
            case WEEKLY -> {
                WeekFields wf = WeekFields.of(Locale.getDefault());
                yield lastUpdatedDate.getYear() != today.getYear()
                        || lastUpdatedDate.get(wf.weekOfWeekBasedYear()) != today.get(wf.weekOfWeekBasedYear());
            }
            case MONTHLY -> lastUpdatedDate.getYear() != today.getYear()
                    || lastUpdatedDate.getMonth() != today.getMonth();
            case NEVER -> false;
        };
    }

    String formatTokenNumber(String prefix, int number) {
        String sep = tokenSeparator != null ? tokenSeparator : "";
        return String.format("%s%s%03d", prefix.toUpperCase(), sep, number);
    }

    public TokenResponse toResponse(Token t) {
        return new TokenResponse(
                t.getTokenId(),
                t.getTokenNumber(),
                t.getPatient().getPatientId(),
                t.getPatient().getPatientName(),
                t.getPatient().getMobileNumber(),
                t.getDepartment().getDepartmentId(),
                t.getDepartment().getDepartmentName(),
                t.getDoctor() != null ? t.getDoctor().getDoctorId() : null,
                t.getDoctor() != null ? t.getDoctor().getDoctorName() : null,
                t.getCounter() != null ? t.getCounter().getCounterId() : null,
                t.getCounter() != null ? t.getCounter().getCounterName() : null,
                t.getAppointmentType(),
                t.getQueuePosition(),
                t.getEstimatedWaitingTime(),
                t.getTokenStatus(),
                t.getTokenDate(),
                t.getCreatedAt(),
                t.getCalledAt(),
                t.getCompletedAt()
        );
    }
}
