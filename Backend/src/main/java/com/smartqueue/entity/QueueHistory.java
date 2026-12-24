package com.smartqueue.entity;

import com.smartqueue.entity.enums.TokenStatus;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "queue_history")
public class QueueHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "history_id")
    private Long historyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "token_id", nullable = false)
    private Token token;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "staff_id")
    private Staff staff;

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_status", columnDefinition = "ENUM('WAITING','SERVING','COMPLETED','SKIPPED')")
    private TokenStatus previousStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_status", nullable = false, columnDefinition = "ENUM('WAITING','SERVING','COMPLETED','SKIPPED')")
    private TokenStatus newStatus;

    @Column(name = "action_time", nullable = false, insertable = false, updatable = false)
    private LocalDateTime actionTime;

    public QueueHistory() {}

    public Long getHistoryId() { return historyId; }
    public void setHistoryId(Long historyId) { this.historyId = historyId; }

    public Token getToken() { return token; }
    public void setToken(Token token) { this.token = token; }

    public Staff getStaff() { return staff; }
    public void setStaff(Staff staff) { this.staff = staff; }

    public TokenStatus getPreviousStatus() { return previousStatus; }
    public void setPreviousStatus(TokenStatus previousStatus) { this.previousStatus = previousStatus; }

    public TokenStatus getNewStatus() { return newStatus; }
    public void setNewStatus(TokenStatus newStatus) { this.newStatus = newStatus; }

    public LocalDateTime getActionTime() { return actionTime; }
    public void setActionTime(LocalDateTime actionTime) { this.actionTime = actionTime; }
}
