package com.smartqueue.repository;

import com.smartqueue.entity.Doctor;
import com.smartqueue.entity.enums.DoctorStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DoctorRepository extends JpaRepository<Doctor, Integer> {
    List<Doctor> findByDepartment_DepartmentIdOrderByDoctorIdAsc(Integer departmentId);
    List<Doctor> findByDepartment_DepartmentIdAndStatusOrderByDoctorIdAsc(Integer departmentId, DoctorStatus status);
}
