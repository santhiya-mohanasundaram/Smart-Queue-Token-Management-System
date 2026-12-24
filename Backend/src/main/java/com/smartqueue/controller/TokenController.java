package com.smartqueue.controller;

import com.smartqueue.dto.TokenDtos.CreateTokenRequest;
import com.smartqueue.dto.TokenDtos.TokenResponse;
import com.smartqueue.dto.TokenDtos.TokenStatusResponse;
import com.smartqueue.service.TokenService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/tokens")
public class TokenController {

    private final TokenService tokenService;

    public TokenController(TokenService tokenService) {
        this.tokenService = tokenService;
    }

    @PostMapping
    public ResponseEntity<TokenResponse> generateToken(@Valid @RequestBody CreateTokenRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tokenService.generateToken(request));
    }

    @GetMapping
    public ResponseEntity<List<TokenResponse>> getAllTokens(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Integer departmentId) {
        return ResponseEntity.ok(tokenService.getAllTokens(date, departmentId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TokenResponse> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(tokenService.getTokenById(id));
    }

    @GetMapping("/status/{tokenNumber}")
    public ResponseEntity<TokenStatusResponse> getStatus(@PathVariable String tokenNumber) {
        return ResponseEntity.ok(tokenService.getTokenStatus(tokenNumber));
    }
}
