package com.resourcealloc.service;

import com.resourcealloc.dto.AllocationDTO;
import com.resourcealloc.dto.CapacityDTO;
import com.resourcealloc.entity.*;
import com.resourcealloc.exception.AllocationExceededException;
import com.resourcealloc.exception.ResourceNotFoundException;
import com.resourcealloc.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AllocationService {

    private static final int WORKING_DAYS = 22;
    private static final int HOURS_PER_DAY = 8;

    private final AllocationRepository allocationRepository;
    private final ResourceRepository resourceRepository;
    private final ProjectRepository projectRepository;
    private final HourlyRateRepository hourlyRateRepository;

    // ======================== QUERIES ========================

    public List<AllocationDTO> getAllAllocations() {
        return allocationRepository.findByIsActiveTrueOrderByCreatedAtDesc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public AllocationDTO getAllocationById(Long id) {
        return toDTO(findOrThrow(id));
    }

    public List<AllocationDTO> getByResource(Long resourceId) {
        return allocationRepository.findByResourceIdAndIsActiveTrue(resourceId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<AllocationDTO> getByProject(Long projectId) {
        return allocationRepository.findByProjectIdAndIsActiveTrue(projectId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<AllocationDTO> getFiltered(Long resourceId, Long projectId) {
        if (resourceId != null && projectId != null) {
            return allocationRepository.findByResourceIdAndProjectIdAndIsActiveTrue(resourceId, projectId)
                    .stream().map(this::toDTO).collect(Collectors.toList());
        } else if (resourceId != null) {
            return getByResource(resourceId);
        } else if (projectId != null) {
            return getByProject(projectId);
        }
        return getAllAllocations();
    }

    public CapacityDTO getCapacity(Long resourceId, Integer year) {
        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new ResourceNotFoundException("Resource not found: " + resourceId));

        List<BigDecimal> monthlyTotals = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            BigDecimal total = allocationRepository.sumFractionForResourceMonth(resourceId, year, m, null);
            monthlyTotals.add(total != null ? total : BigDecimal.ZERO);
        }

        return CapacityDTO.builder()
                .resourceId(resourceId)
                .resourceName(resource.getFullName())
                .roleTitle(resource.getRoleTitle())
                .allocationYear(year)
                .monthlyTotals(monthlyTotals)
                .build();
    }

    // ======================== MUTATIONS ========================

    @Transactional
    public AllocationDTO createAllocation(AllocationDTO dto) {
        Resource resource = resourceRepository.findById(dto.getResourceId())
                .orElseThrow(() -> new ResourceNotFoundException("Resource not found: " + dto.getResourceId()));
        Project project = projectRepository.findById(dto.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + dto.getProjectId()));
        HourlyRate rate = hourlyRateRepository.findById(dto.getHourlyRateId())
                .orElseThrow(() -> new ResourceNotFoundException("Hourly rate not found: " + dto.getHourlyRateId()));

        // Validate fractions
        validateFractions(dto.getMonthlyFractions(), dto.getResourceId(), dto.getAllocationYear(), null);

        Allocation entity = Allocation.builder()
                .resource(resource)
                .project(project)
                .hourlyRate(rate)
                .allocationYear(dto.getAllocationYear())
                .notes(dto.getNotes())
                .isActive(true)
                .createdBy("SYSTEM")
                .months(new ArrayList<>())
                .build();

        // Build month entities
        List<AllocationMonth> months = buildMonthEntities(dto.getMonthlyFractions(), entity);
        entity.setMonthFractions(months);

        Allocation saved = allocationRepository.save(entity);
        log.info("Created allocation: resource={} project={} id={}",
                resource.getFullName(), project.getProjectName(), saved.getId());
        return toDTO(saved);
    }

    @Transactional
    public AllocationDTO updateAllocation(Long id, AllocationDTO dto) {
        Allocation existing = findOrThrow(id);

        HourlyRate rate = hourlyRateRepository.findById(dto.getHourlyRateId())
                .orElseThrow(() -> new ResourceNotFoundException("Hourly rate not found: " + dto.getHourlyRateId()));

        // Validate fractions (excluding current allocation)
        validateFractions(dto.getMonthlyFractions(), existing.getResource().getId(),
                existing.getAllocationYear(), existing.getId());

        existing.setHourlyRate(rate);
        existing.setNotes(dto.getNotes());

        List<AllocationMonth> months = buildMonthEntities(dto.getMonthlyFractions(), existing);
        existing.setMonthFractions(months);

        Allocation saved = allocationRepository.save(existing);
        log.info("Updated allocation: {}", saved.getId());
        return toDTO(saved);
    }

    @Transactional
    public void deleteAllocation(Long id) {
        Allocation entity = findOrThrow(id);
        entity.setIsActive(false);
        allocationRepository.save(entity);
        log.info("Soft-deleted allocation: {}", id);
    }

    // ======================== HELPERS ========================

    private void validateFractions(List<BigDecimal> fractions, Long resourceId, Integer year, Long excludeId) {
        if (fractions == null || fractions.size() != 12) {
            throw new IllegalArgumentException("Exactly 12 monthly fractions are required");
        }
        for (int i = 0; i < 12; i++) {
            BigDecimal frac = fractions.get(i);
            if (frac.compareTo(BigDecimal.ZERO) < 0 || frac.compareTo(BigDecimal.ONE) > 0) {
                throw new AllocationExceededException(
                        "Month " + (i + 1) + ": fraction must be between 0 and 1, got " + frac);
            }
            BigDecimal existingTotal = allocationRepository.sumFractionForResourceMonth(
                    resourceId, year, i + 1, excludeId);
            if (existingTotal == null) existingTotal = BigDecimal.ZERO;

            if (existingTotal.add(frac).compareTo(BigDecimal.ONE) > 0) {
                throw new AllocationExceededException(
                        "Month " + (i + 1) + ": total allocation would be " +
                        existingTotal.add(frac) + " (exceeds 1.0). Current usage: " + existingTotal);
            }
        }
    }

    private List<AllocationMonth> buildMonthEntities(List<BigDecimal> fractions, Allocation parent) {
        List<AllocationMonth> months = new ArrayList<>();
        for (int i = 0; i < 12; i++) {
            months.add(AllocationMonth.builder()
                    .allocation(parent)
                    .monthNumber(i + 1)
                    .fraction(fractions.get(i).setScale(2, RoundingMode.HALF_UP))
                    .build());
        }
        return months;
    }

    private Allocation findOrThrow(Long id) {
        return allocationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found: " + id));
    }

    private AllocationDTO toDTO(Allocation e) {
        List<BigDecimal> fractions = new ArrayList<>();
        List<BigDecimal> costs = new ArrayList<>();
        BigDecimal rateVal = e.getHourlyRate().getRateValue();
        BigDecimal yearlyTotal = BigDecimal.ZERO;

        for (int m = 1; m <= 12; m++) {
            BigDecimal frac = BigDecimal.ZERO;
            for (AllocationMonth am : e.getMonths()) {
                if (am.getMonthNumber() == m) {
                    frac = am.getFraction();
                    break;
                }
            }
            fractions.add(frac);
            BigDecimal monthlyCost = frac.multiply(BigDecimal.valueOf(WORKING_DAYS))
                    .multiply(BigDecimal.valueOf(HOURS_PER_DAY))
                    .multiply(rateVal)
                    .setScale(2, RoundingMode.HALF_UP);
            costs.add(monthlyCost);
            yearlyTotal = yearlyTotal.add(monthlyCost);
        }

        return AllocationDTO.builder()
                .id(e.getId())
                .resourceId(e.getResource().getId())
                .projectId(e.getProject().getId())
                .hourlyRateId(e.getHourlyRate().getId())
                .allocationYear(e.getAllocationYear())
                .notes(e.getNotes())
                .isActive(e.getIsActive())
                .monthlyFractions(fractions)
                .resourceName(e.getResource().getFullName())
                .resourceRole(e.getResource().getRoleTitle())
                .projectName(e.getProject().getProjectName())
                .sltName(e.getProject().getSltName())
                .projectDepartment(e.getProject().getDepartment())
                .projectStatus(e.getProject().getStatus())
                .hourlyRateValue(rateVal)
                .monthlyCosts(costs)
                .yearlyCost(yearlyTotal)
                .createdAt(e.getCreatedAt())
                .updatedAt(e.getUpdatedAt())
                .build();
    }
}
