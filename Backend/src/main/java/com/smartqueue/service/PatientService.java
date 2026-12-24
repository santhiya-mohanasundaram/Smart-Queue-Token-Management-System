package com.smartqueue.service;

import com.smartqueue.dto.PatientDtos.PatientRequest;
import com.smartqueue.dto.PatientDtos.PatientResponse;
import com.smartqueue.entity.Patient;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Transactional
    public PatientResponse registerPatient(PatientRequest request) {
        Patient patient = new Patient();
        patient.setPatientName(request.patientName().trim());
        patient.setMobileNumber(request.mobileNumber().trim());
        return toResponse(patientRepository.save(patient));
    }

    @Transactional(readOnly = true)
    public List<PatientResponse> getAllPatients(String mobileNumber) {
        List<Patient> patients = (mobileNumber != null && !mobileNumber.isBlank())
                ? patientRepository.findByMobileNumberOrderByCreatedAtDesc(mobileNumber.trim())
                : patientRepository.findAll();
        return patients.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PatientResponse getPatientById(Integer id) {
        return toResponse(findOrThrow(id));
    }

    public Patient findOrThrow(Integer id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));
    }

    private PatientResponse toResponse(Patient p) {
        return new PatientResponse(
                p.getPatientId(),
                p.getPatientName(),
                p.getMobileNumber(),
                p.getCreatedAt()
        );
    }
}
