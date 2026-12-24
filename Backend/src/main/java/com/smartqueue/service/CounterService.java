package com.smartqueue.service;

import com.smartqueue.dto.CounterDtos.CounterRequest;
import com.smartqueue.dto.CounterDtos.CounterResponse;
import com.smartqueue.entity.Counter;
import com.smartqueue.entity.Department;
import com.smartqueue.entity.enums.CounterStatus;
import com.smartqueue.exception.ConflictException;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.CounterRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CounterService {

    private final CounterRepository counterRepository;
    private final DepartmentService departmentService;

    public CounterService(CounterRepository counterRepository, DepartmentService departmentService) {
        this.counterRepository = counterRepository;
        this.departmentService = departmentService;
    }

    @Transactional(readOnly = true)
    public List<CounterResponse> getAllCounters(Integer departmentId) {
        List<Counter> counters = (departmentId != null)
                ? counterRepository.findByDepartment_DepartmentIdOrderByCounterIdAsc(departmentId)
                : counterRepository.findAll();
        return counters.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CounterResponse getCounterById(Integer id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public CounterResponse createCounter(CounterRequest request) {
        String name = request.counterName().trim();
        if (counterRepository.existsByCounterNameIgnoreCase(name)) {
            throw new ConflictException("Counter already exists: " + name);
        }
        Department department = departmentService.findOrThrow(request.departmentId());
        Counter counter = new Counter();
        counter.setCounterName(name);
        counter.setDepartment(department);
        counter.setStatus(request.status() != null ? request.status() : CounterStatus.AVAILABLE);
        return toResponse(counterRepository.save(counter));
    }

    @Transactional
    public CounterResponse updateCounter(Integer id, CounterRequest request) {
        Counter counter = findOrThrow(id);
        String name = request.counterName().trim();
        if (!counter.getCounterName().equalsIgnoreCase(name)
                && counterRepository.existsByCounterNameIgnoreCase(name)) {
            throw new ConflictException("Counter already exists: " + name);
        }
        Department department = departmentService.findOrThrow(request.departmentId());
        counter.setCounterName(name);
        counter.setDepartment(department);
        if (request.status() != null) {
            counter.setStatus(request.status());
        }
        return toResponse(counterRepository.save(counter));
    }

    @Transactional
    public void deleteCounter(Integer id) {
        counterRepository.delete(findOrThrow(id));
    }

    public Counter findOrThrow(Integer id) {
        return counterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Counter not found with id: " + id));
    }

    private CounterResponse toResponse(Counter c) {
        return new CounterResponse(
                c.getCounterId(),
                c.getCounterName(),
                c.getDepartment().getDepartmentId(),
                c.getDepartment().getDepartmentName(),
                c.getStatus()
        );
    }
}
