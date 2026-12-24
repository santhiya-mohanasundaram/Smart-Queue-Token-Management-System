package com.smartqueue.service;

import com.smartqueue.dto.DepartmentDtos.DepartmentResponse;
import com.smartqueue.dto.ReportDtos.*;
import com.smartqueue.entity.Token;
import com.smartqueue.entity.enums.TokenStatus;
import com.smartqueue.repository.TokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final TokenRepository tokenRepository;
    private final DepartmentService departmentService;

    public ReportService(TokenRepository tokenRepository, DepartmentService departmentService) {
        this.tokenRepository = tokenRepository;
        this.departmentService = departmentService;
    }

    @Transactional(readOnly = true)
    public DailyReportResponse getDailyReport(LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        List<Token> tokens = tokenRepository
                .findByTokenDateOrderByDepartment_DepartmentIdAscQueuePositionAscTokenIdAsc(targetDate);

        long waiting = countByStatus(tokens, TokenStatus.WAITING);
        long serving = countByStatus(tokens, TokenStatus.SERVING);
        long completed = countByStatus(tokens, TokenStatus.COMPLETED);
        long skipped = countByStatus(tokens, TokenStatus.SKIPPED);

        double avgWait = averageWaitMinutes(tokens);
        double avgService = averageServiceMinutes(tokens);

        return new DailyReportResponse(
                targetDate,
                tokens.size(),
                waiting,
                serving,
                completed,
                skipped,
                round2(avgWait),
                round2(avgService)
        );
    }

    @Transactional(readOnly = true)
    public WaitingTimeReportResponse getWaitingTimeReport(LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        List<Token> allTokens = tokenRepository
                .findByTokenDateOrderByDepartment_DepartmentIdAscQueuePositionAscTokenIdAsc(targetDate);

        Map<Integer, List<Token>> byDept = allTokens.stream()
                .collect(Collectors.groupingBy(t -> t.getDepartment().getDepartmentId()));

        List<WaitingTimeEntry> entries = new ArrayList<>();
        for (DepartmentResponse dept : departmentService.getAllDepartments()) {
            List<Token> deptTokens = byDept.getOrDefault(dept.departmentId(), List.of());
            List<Long> actualWaits = deptTokens.stream()
                    .filter(t -> t.getCreatedAt() != null && t.getCalledAt() != null)
                    .map(t -> Math.max(0L, Duration.between(t.getCreatedAt(), t.getCalledAt()).toMinutes()))
                    .toList();

            double avgActual = actualWaits.stream().mapToLong(Long::longValue).average().orElse(0.0);
            long minActual = actualWaits.stream().mapToLong(Long::longValue).min().orElse(0L);
            long maxActual = actualWaits.stream().mapToLong(Long::longValue).max().orElse(0L);
            double avgEstimated = deptTokens.stream()
                    .mapToInt(Token::getEstimatedWaitingTime).average().orElse(0.0);

            entries.add(new WaitingTimeEntry(
                    dept.departmentId(),
                    dept.departmentName(),
                    actualWaits.size(),
                    round2(avgActual),
                    round2(avgEstimated),
                    maxActual,
                    minActual
            ));
        }

        return new WaitingTimeReportResponse(
                targetDate,
                round2(averageWaitMinutes(allTokens)),
                entries
        );
    }

    @Transactional(readOnly = true)
    public DepartmentReportResponse getDepartmentReport(LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        List<Token> allTokens = tokenRepository
                .findByTokenDateOrderByDepartment_DepartmentIdAscQueuePositionAscTokenIdAsc(targetDate);

        Map<Integer, List<Token>> byDept = allTokens.stream()
                .collect(Collectors.groupingBy(t -> t.getDepartment().getDepartmentId()));

        List<DepartmentReportEntry> entries = departmentService.getAllDepartments().stream()
                .map(dept -> {
                    List<Token> deptTokens = byDept.getOrDefault(dept.departmentId(), List.of());
                    return new DepartmentReportEntry(
                            dept.departmentId(),
                            dept.departmentName(),
                            deptTokens.size(),
                            countByStatus(deptTokens, TokenStatus.WAITING),
                            countByStatus(deptTokens, TokenStatus.SERVING),
                            countByStatus(deptTokens, TokenStatus.COMPLETED),
                            countByStatus(deptTokens, TokenStatus.SKIPPED),
                            round2(averageWaitMinutes(deptTokens))
                    );
                })
                .toList();

        return new DepartmentReportResponse(targetDate, entries);
    }

    private long countByStatus(List<Token> tokens, TokenStatus status) {
        return tokens.stream().filter(t -> t.getTokenStatus() == status).count();
    }

    private double averageWaitMinutes(List<Token> tokens) {
        return tokens.stream()
                .filter(t -> t.getCreatedAt() != null && t.getCalledAt() != null)
                .mapToLong(t -> Math.max(0L, Duration.between(t.getCreatedAt(), t.getCalledAt()).toMinutes()))
                .average()
                .orElse(0.0);
    }

    private double averageServiceMinutes(List<Token> tokens) {
        return tokens.stream()
                .filter(t -> t.getCalledAt() != null && t.getCompletedAt() != null)
                .mapToLong(t -> Math.max(0L, Duration.between(t.getCalledAt(), t.getCompletedAt()).toMinutes()))
                .average()
                .orElse(0.0);
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
