package com.smartqueue.controller;

import com.smartqueue.dto.PatientDtos.PatientRequest;
import com.smartqueue.dto.PatientDtos.PatientResponse;
import com.smartqueue.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    @PostMapping
    public ResponseEntity<PatientResponse> register(@Valid @RequestBody PatientRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patientService.registerPatient(request));
    }

    @GetMapping
    public ResponseEntity<List<PatientResponse>> getAll(
            @RequestParam(required = false) String mobileNumber) {
        return ResponseEntity.ok(patientService.getAllPatients(mobileNumber));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientResponse> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(patientService.getPatientById(id));
    }
}
