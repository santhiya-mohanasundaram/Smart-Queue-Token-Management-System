package com.smartqueue.repository;

import com.smartqueue.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PatientRepository extends JpaRepository<Patient, Integer> {
    List<Patient> findByMobileNumberOrderByCreatedAtDesc(String mobileNumber);
}
