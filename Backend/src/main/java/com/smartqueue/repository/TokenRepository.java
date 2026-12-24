package com.smartqueue.repository;

import com.smartqueue.entity.Token;
import com.smartqueue.entity.enums.TokenStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface TokenRepository extends JpaRepository<Token, Integer> {

    Optional<Token> findFirstByTokenNumberIgnoreCaseOrderByTokenDateDescTokenIdDesc(String tokenNumber);

    Optional<Token> findByTokenNumberIgnoreCaseAndTokenDate(String tokenNumber, LocalDate tokenDate);

    boolean existsByDepartment_DepartmentIdAndTokenDateAndTokenNumber(
            Integer departmentId, LocalDate tokenDate, String tokenNumber);

    List<Token> findByTokenDateOrderByDepartment_DepartmentIdAscQueuePositionAscTokenIdAsc(LocalDate tokenDate);

    List<Token> findByDepartment_DepartmentIdAndTokenDateOrderByQueuePositionAscTokenIdAsc(
            Integer departmentId, LocalDate tokenDate);

    List<Token> findByDepartment_DepartmentIdAndTokenDateAndTokenStatusOrderByQueuePositionAscTokenIdAsc(
            Integer departmentId, LocalDate tokenDate, TokenStatus status);

    List<Token> findByDepartment_DepartmentIdAndTokenDateAndTokenStatusInOrderByQueuePositionAscTokenIdAsc(
            Integer departmentId, LocalDate tokenDate, Collection<TokenStatus> statuses);

    long countByDepartment_DepartmentIdAndTokenDateAndTokenStatus(
            Integer departmentId, LocalDate tokenDate, TokenStatus status);

    long countByDepartment_DepartmentIdAndTokenDateAndTokenStatusAndQueuePositionLessThan(
            Integer departmentId, LocalDate tokenDate, TokenStatus status, Integer queuePosition);

    Optional<Token> findFirstByCounter_CounterIdAndTokenStatus(Integer counterId, TokenStatus status);

    boolean existsByCounter_CounterIdAndTokenStatus(Integer counterId, TokenStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Token t WHERE t.tokenId = :tokenId")
    Optional<Token> findByIdForUpdate(@Param("tokenId") Integer tokenId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Token t WHERE t.department.departmentId = :departmentId " +
           "AND t.tokenDate = :tokenDate AND t.tokenStatus = :status " +
           "ORDER BY t.queuePosition ASC, t.tokenId ASC")
    List<Token> findEligibleWaitingTokensForUpdate(
            @Param("departmentId") Integer departmentId,
            @Param("tokenDate") LocalDate tokenDate,
            @Param("status") TokenStatus status);

    @Query("SELECT COALESCE(MAX(t.queuePosition), 0) FROM Token t " +
           "WHERE t.department.departmentId = :departmentId " +
           "AND t.tokenDate = :tokenDate AND t.tokenStatus = 'WAITING'")
    Integer findMaxWaitingQueuePosition(
            @Param("departmentId") Integer departmentId,
            @Param("tokenDate") LocalDate tokenDate);
}
