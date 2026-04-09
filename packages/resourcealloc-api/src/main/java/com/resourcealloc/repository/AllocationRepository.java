package com.resourcealloc.repository;

import com.resourcealloc.entity.Allocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface AllocationRepository extends JpaRepository<Allocation, Long> {

    List<Allocation> findByIsActiveTrueOrderByCreatedAtDesc();

    List<Allocation> findByResourceIdAndIsActiveTrue(Long resourceId);

    List<Allocation> findByProjectIdAndIsActiveTrue(Long projectId);

    List<Allocation> findByResourceIdAndProjectIdAndIsActiveTrue(Long resourceId, Long projectId);

    List<Allocation> findByResourceIdAndAllocationYearAndIsActiveTrue(Long resourceId, Integer year);

    @Query("SELECT COALESCE(SUM(am.fraction), 0) FROM AllocationMonth am " +
           "JOIN am.allocation a " +
           "WHERE a.resource.id = :resourceId " +
           "AND a.allocationYear = :year " +
           "AND am.monthNumber = :month " +
           "AND a.isActive = true " +
           "AND (:excludeAllocId IS NULL OR a.id <> :excludeAllocId)")
    BigDecimal sumFractionForResourceMonth(
            @Param("resourceId") Long resourceId,
            @Param("year") Integer year,
            @Param("month") Integer month,
            @Param("excludeAllocId") Long excludeAllocId);
}
