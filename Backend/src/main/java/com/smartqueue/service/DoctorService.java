package com.smartqueue.service;

import com.smartqueue.dto.DoctorDtos.DoctorRequest;
import com.smartqueue.dto.DoctorDtos.DoctorResponse;
import com.smartqueue.entity.Department;
import com.smartqueue.entity.Doctor;
import com.smartqueue.entity.enums.DoctorStatus;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final DepartmentService departmentService;

    public DoctorService(DoctorRepository doctorRepository, DepartmentService departmentService) {
        this.doctorRepository = doctorRepository;
        this.departmentService = departmentService;
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> getAllDoctors(Integer departmentId) {
        List<Doctor> doctors = (departmentId != null)
                ? doctorRepository.findByDepartment_DepartmentIdOrderByDoctorIdAsc(departmentId)
                : doctorRepository.findAll();
        return doctors.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public DoctorResponse getDoctorById(Integer id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public DoctorResponse createDoctor(DoctorRequest request) {
        Department department = departmentService.findOrThrow(request.departmentId());
        Doctor doctor = new Doctor();
        doctor.setDoctorName(request.doctorName().trim());
        doctor.setDepartment(department);
        doctor.setSpecialization(request.specialization().trim());
        doctor.setPhone(request.phone());
        doctor.setStatus(request.status() != null ? request.status() : DoctorStatus.AVAILABLE);
        return toResponse(doctorRepository.save(doctor));
    }

    @Transactional
    public DoctorResponse updateDoctor(Integer id, DoctorRequest request) {
        Doctor doctor = findOrThrow(id);
        Department department = departmentService.findOrThrow(request.departmentId());
        doctor.setDoctorName(request.doctorName().trim());
        doctor.setDepartment(department);
        doctor.setSpecialization(request.specialization().trim());
        doctor.setPhone(request.phone());
        if (request.status() != null) {
            doctor.setStatus(request.status());
        }
        return toResponse(doctorRepository.save(doctor));
    }

    @Transactional
    public void deleteDoctor(Integer id) {
        doctorRepository.delete(findOrThrow(id));
    }

    public Doctor findOrThrow(Integer id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
    }

    private DoctorResponse toResponse(Doctor d) {
        return new DoctorResponse(
                d.getDoctorId(),
                d.getDoctorName(),
                d.getDepartment().getDepartmentId(),
                d.getDepartment().getDepartmentName(),
                d.getSpecialization(),
                d.getPhone(),
                d.getStatus()
        );
    }
}
