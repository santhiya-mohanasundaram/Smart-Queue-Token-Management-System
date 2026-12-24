package com.smartqueue.repository;

import com.smartqueue.entity.QueueHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QueueHistoryRepository extends JpaRepository<QueueHistory, Long> {
    List<QueueHistory> findByToken_TokenIdOrderByActionTimeAscHistoryIdAsc(Integer tokenId);
    List<QueueHistory> findByStaff_StaffIdOrderByActionTimeDesc(Integer staffId);
}
