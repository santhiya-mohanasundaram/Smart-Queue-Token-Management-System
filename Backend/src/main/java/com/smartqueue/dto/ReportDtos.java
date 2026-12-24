package com.smartqueue.dto;

import java.time.LocalDate;
import java.util.List;

public final class ReportDtos {
    private ReportDtos() {}

    public record DailyReportResponse(
            LocalDate date,
            long totalTokens,
            long waitingTokens,
            long servingTokens,
            long completedTokens,
            long skippedTokens,
            double averageWaitingMinutes,
            double averageServiceMinutes
    ) {}

    public record WaitingTimeEntry(
            Integer departmentId,
            String departmentName,
            long totalServed,
            double averageActualWaitMinutes,
            double averageEstimatedWaitMinutes,
            long maxActualWaitMinutes,
            long minActualWaitMinutes
    ) {}

    public record WaitingTimeReportResponse(
            LocalDate date,
            double overallAverageWaitMinutes,
            List<WaitingTimeEntry> departments
    ) {}

    public record DepartmentReportEntry(
            Integer departmentId,
            String departmentName,
            long totalTokens,
            long waiting,
            long serving,
            long completed,
            long skipped,
            double averageWaitMinutes
    ) {}

    public record DepartmentReportResponse(
            LocalDate date,
            List<DepartmentReportEntry> departments
    ) {}
}
