package com.smartqueue.controller;

import com.smartqueue.dto.QueueDtos.CallNextRequest;
import com.smartqueue.dto.QueueDtos.DepartmentQueueResponse;
import com.smartqueue.dto.TokenDtos.TokenResponse;
import com.smartqueue.security.UserPrincipal;
import com.smartqueue.service.QueueService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/queue")
public class QueueController {

    private final QueueService queueService;

    public QueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping
    public ResponseEntity<List<DepartmentQueueResponse>> getAllQueues(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(queueService.getAllDepartmentQueues(date));
    }

    @GetMapping("/department/{departmentId}")
    public ResponseEntity<DepartmentQueueResponse> getDepartmentQueue(
            @PathVariable Integer departmentId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(queueService.getDepartmentQueue(departmentId, date));
    }

    @PostMapping("/call-next")
    public ResponseEntity<TokenResponse> callNext(
            @Valid @RequestBody CallNextRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(queueService.callNextPatient(request, principal));
    }

    @PutMapping("/{tokenId}/complete")
    public ResponseEntity<TokenResponse> complete(
            @PathVariable Integer tokenId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(queueService.completeToken(tokenId, principal));
    }

    @PutMapping("/{tokenId}/skip")
    public ResponseEntity<TokenResponse> skip(
            @PathVariable Integer tokenId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(queueService.skipToken(tokenId, principal));
    }
}
