package com.smartqueue.entity;

import com.smartqueue.entity.enums.AppointmentType;
import com.smartqueue.entity.enums.TokenStatus;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "tokens")
public class Token {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "token_id")
    private Integer tokenId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "counter_id")
    private Counter counter;

    @Column(name = "token_number", nullable = false, length = 20)
    private String tokenNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "appointment_type", nullable = false,
            columnDefinition = "ENUM('WALK_IN','FOLLOW_UP','SENIOR_CITIZEN','EMERGENCY')")
    private AppointmentType appointmentType = AppointmentType.WALK_IN;

    @Column(name = "queue_position", nullable = false)
    private Integer queuePosition = 1;

    @Column(name = "estimated_waiting_time", nullable = false)
    private Integer estimatedWaitingTime = 10;

    @Enumerated(EnumType.STRING)
    @Column(name = "token_status", nullable = false,
            columnDefinition = "ENUM('WAITING','SERVING','COMPLETED','SKIPPED')")
    private TokenStatus tokenStatus = TokenStatus.WAITING;

    @Column(name = "token_date", nullable = false)
    private LocalDate tokenDate;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "called_at")
    private LocalDateTime calledAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "active_serving_counter_id", insertable = false, updatable = false)
    private Integer activeServingCounterId;

    public Token() {}

    public Integer getTokenId() { return tokenId; }
    public void setTokenId(Integer tokenId) { this.tokenId = tokenId; }

    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }

    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }

    public Doctor getDoctor() { return doctor; }
    public void setDoctor(Doctor doctor) { this.doctor = doctor; }

    public Counter getCounter() { return counter; }
    public void setCounter(Counter counter) { this.counter = counter; }

    public String getTokenNumber() { return tokenNumber; }
    public void setTokenNumber(String tokenNumber) { this.tokenNumber = tokenNumber; }

    public AppointmentType getAppointmentType() { return appointmentType; }
    public void setAppointmentType(AppointmentType appointmentType) { this.appointmentType = appointmentType; }

    public Integer getQueuePosition() { return queuePosition; }
    public void setQueuePosition(Integer queuePosition) { this.queuePosition = queuePosition; }

    public Integer getEstimatedWaitingTime() { return estimatedWaitingTime; }
    public void setEstimatedWaitingTime(Integer estimatedWaitingTime) { this.estimatedWaitingTime = estimatedWaitingTime; }

    public TokenStatus getTokenStatus() { return tokenStatus; }
    public void setTokenStatus(TokenStatus tokenStatus) { this.tokenStatus = tokenStatus; }

    public LocalDate getTokenDate() { return tokenDate; }
    public void setTokenDate(LocalDate tokenDate) { this.tokenDate = tokenDate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getCalledAt() { return calledAt; }
    public void setCalledAt(LocalDateTime calledAt) { this.calledAt = calledAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }

    public Integer getActiveServingCounterId() { return activeServingCounterId; }
}
