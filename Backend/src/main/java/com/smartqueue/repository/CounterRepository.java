package com.smartqueue.repository;

import com.smartqueue.entity.Counter;
import com.smartqueue.entity.enums.CounterStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CounterRepository extends JpaRepository<Counter, Integer> {
    boolean existsByCounterNameIgnoreCase(String counterName);
    List<Counter> findByDepartment_DepartmentIdOrderByCounterIdAsc(Integer departmentId);
    List<Counter> findByDepartment_DepartmentIdAndStatusOrderByCounterIdAsc(Integer departmentId, CounterStatus status);
}
