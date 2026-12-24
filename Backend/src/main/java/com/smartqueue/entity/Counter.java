package com.smartqueue.entity;

import com.smartqueue.entity.enums.CounterStatus;
import jakarta.persistence.*;

@Entity
@Table(name = "counters")
public class Counter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "counter_id")
    private Integer counterId;

    @Column(name = "counter_name", nullable = false, unique = true, length = 60)
    private String counterName;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, columnDefinition = "ENUM('AVAILABLE','BUSY','INACTIVE')")
    private CounterStatus status = CounterStatus.AVAILABLE;

    public Counter() {}

    public Integer getCounterId() { return counterId; }
    public void setCounterId(Integer counterId) { this.counterId = counterId; }

    public String getCounterName() { return counterName; }
    public void setCounterName(String counterName) { this.counterName = counterName; }

    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }

    public CounterStatus getStatus() { return status; }
    public void setStatus(CounterStatus status) { this.status = status; }
}
