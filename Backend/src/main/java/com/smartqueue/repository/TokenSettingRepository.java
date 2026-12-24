package com.smartqueue.repository;

import com.smartqueue.entity.TokenSetting;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface TokenSettingRepository extends JpaRepository<TokenSetting, Integer> {

    Optional<TokenSetting> findByDepartment_DepartmentId(Integer departmentId);

    boolean existsByTokenPrefixIgnoreCase(String tokenPrefix);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT ts FROM TokenSetting ts WHERE ts.department.departmentId = :departmentId")
    Optional<TokenSetting> findByDepartmentIdForUpdate(@Param("departmentId") Integer departmentId);
}
