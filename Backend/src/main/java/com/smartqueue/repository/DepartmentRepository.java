package com.smartqueue.repository;

import com.smartqueue.entity.Department;
import com.smartqueue.entity.enums.DepartmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DepartmentRepository extends JpaRepository<Department, Integer> {
    Optional<Department> findByDepartmentNameIgnoreCase(String departmentName);
    boolean existsByDepartmentNameIgnoreCase(String departmentName);
    List<Department> findByStatusOrderByDepartmentIdAsc(DepartmentStatus status);
}
