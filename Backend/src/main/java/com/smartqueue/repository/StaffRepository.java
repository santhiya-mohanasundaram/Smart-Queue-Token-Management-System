package com.smartqueue.repository;

import com.smartqueue.entity.Staff;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StaffRepository extends JpaRepository<Staff, Integer> {
    Optional<Staff> findByUser_UserId(Integer userId);
    Optional<Staff> findByUser_EmailIgnoreCase(String email);
    List<Staff> findByDepartment_DepartmentIdOrderByStaffIdAsc(Integer departmentId);
}
