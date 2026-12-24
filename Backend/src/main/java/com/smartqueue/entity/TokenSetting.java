package com.smartqueue.entity;

import com.smartqueue.entity.enums.ResetType;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "token_settings")
public class TokenSetting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "setting_id")
    private Integer settingId;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id", nullable = false, unique = true)
    private Department department;

    @Column(name = "token_prefix", nullable = false, unique = true, length = 10)
    private String tokenPrefix;

    @Column(name = "current_number", nullable = false)
    private Integer currentNumber = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "reset_type", nullable = false, columnDefinition = "ENUM('DAILY','WEEKLY','MONTHLY','NEVER')")
    private ResetType resetType = ResetType.DAILY;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    public TokenSetting() {}

    public Integer getSettingId() { return settingId; }
    public void setSettingId(Integer settingId) { this.settingId = settingId; }

    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }

    public String getTokenPrefix() { return tokenPrefix; }
    public void setTokenPrefix(String tokenPrefix) { this.tokenPrefix = tokenPrefix; }

    public Integer getCurrentNumber() { return currentNumber; }
    public void setCurrentNumber(Integer currentNumber) { this.currentNumber = currentNumber; }

    public ResetType getResetType() { return resetType; }
    public void setResetType(ResetType resetType) { this.resetType = resetType; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
