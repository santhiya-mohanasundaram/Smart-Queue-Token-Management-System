package com.smartqueue.controller;

import com.smartqueue.dto.CounterDtos.CounterRequest;
import com.smartqueue.dto.CounterDtos.CounterResponse;
import com.smartqueue.service.CounterService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/counters")
public class CounterController {

    private final CounterService counterService;

    public CounterController(CounterService counterService) {
        this.counterService = counterService;
    }

    @GetMapping
    public ResponseEntity<List<CounterResponse>> getAll(
            @RequestParam(required = false) Integer departmentId) {
        return ResponseEntity.ok(counterService.getAllCounters(departmentId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CounterResponse> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(counterService.getCounterById(id));
    }

    @PostMapping
    public ResponseEntity<CounterResponse> create(@Valid @RequestBody CounterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(counterService.createCounter(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CounterResponse> update(
            @PathVariable Integer id,
            @Valid @RequestBody CounterRequest request) {
        return ResponseEntity.ok(counterService.updateCounter(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        counterService.deleteCounter(id);
        return ResponseEntity.noContent().build();
    }
}
