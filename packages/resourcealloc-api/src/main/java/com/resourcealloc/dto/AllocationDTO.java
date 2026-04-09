package com.resourcealloc.dto;

import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class AllocationDTO {

    private Long id;

    @NotNull(message = "Resource ID is required")
    private Long resourceId;

    @NotNull(message = "Project ID is required")
    private Long projectId;

    @NotNull(message = "Hourly rate ID is required")
    private Long hourlyRateId;

    @NotNull(message = "Allocation year is required")
    private Integer allocationYear;

    private String notes;
    private Boolean isActive;

    // Month fractions: list of 12 values (index 0 = Jan, index 11 = Dec)
    @NotNull(message = "Monthly fractions are required")
    private List<BigDecimal> monthlyFractions;

    // Read-only fields populated on response
    private String resourceName;
    private String resourceRole;
    private String projectName;
    private String sltName;
    private String projectDepartment;
    private String projectStatus;
    private BigDecimal hourlyRateValue;

    // Computed costs
    private List<BigDecimal> monthlyCosts;
    private BigDecimal yearlyCost;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
