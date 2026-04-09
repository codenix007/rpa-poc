package com.resourcealloc.repository;

import com.resourcealloc.entity.HourlyRate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface HourlyRateRepository extends JpaRepository<HourlyRate, Long> {

    List<HourlyRate> findByIsActiveTrueOrderByRateValueAsc();

    boolean existsByRateValue(BigDecimal rateValue);
}
