package com.resourcealloc.service;

import com.resourcealloc.dto.HourlyRateDTO;
import com.resourcealloc.entity.HourlyRate;
import com.resourcealloc.exception.DuplicateEntityException;
import com.resourcealloc.exception.ResourceNotFoundException;
import com.resourcealloc.repository.HourlyRateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class HourlyRateService {

    private final HourlyRateRepository hourlyRateRepository;

    public List<HourlyRateDTO> getAllActiveRates() {
        return hourlyRateRepository.findByIsActiveTrueOrderByRateValueAsc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public HourlyRateDTO createRate(HourlyRateDTO dto) {
        if (hourlyRateRepository.existsByRateValue(dto.getRateValue())) {
            throw new DuplicateEntityException("Rate already exists: " + dto.getRateValue());
        }
        HourlyRate entity = HourlyRate.builder()
                .rateValue(dto.getRateValue())
                .rateLabel(dto.getRateLabel())
                .isActive(true)
                .build();
        HourlyRate saved = hourlyRateRepository.save(entity);
        log.info("Created hourly rate: ${} ({})", saved.getRateValue(), saved.getId());
        return toDTO(saved);
    }

    @Transactional
    public void deleteRate(Long id) {
        HourlyRate entity = hourlyRateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hourly rate not found: " + id));
        entity.setIsActive(false);
        hourlyRateRepository.save(entity);
        log.info("Soft-deleted hourly rate: {}", id);
    }

    private HourlyRateDTO toDTO(HourlyRate e) {
        return HourlyRateDTO.builder()
                .id(e.getId())
                .rateValue(e.getRateValue())
                .rateLabel(e.getRateLabel())
                .isActive(e.getIsActive())
                .build();
    }
}
