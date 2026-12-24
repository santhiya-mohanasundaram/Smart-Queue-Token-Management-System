package com.smartqueue.controller;

import com.smartqueue.dto.ReportDtos.DailyReportResponse;
import com.smartqueue.dto.ReportDtos.DepartmentReportResponse;
import com.smartqueue.dto.ReportDtos.WaitingTimeReportResponse;
import com.smartqueue.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/daily")
    public ResponseEntity<DailyReportResponse> getDailyReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(reportService.getDailyReport(date));
    }

    @GetMapping("/waiting-time")
    public ResponseEntity<WaitingTimeReportResponse> getWaitingTimeReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(reportService.getWaitingTimeReport(date));
    }

    @GetMapping("/department")
    public ResponseEntity<DepartmentReportResponse> getDepartmentReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(reportService.getDepartmentReport(date));
    }
}
