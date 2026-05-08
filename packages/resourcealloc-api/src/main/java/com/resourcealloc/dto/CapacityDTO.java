package com.resourcealloc.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class CapacityDTO {

    private Long resourceId;
    private String resourceName;
    private String roleTitle;
    private Integer allocationYear;

    // 12 values: total fraction per month across all projects
    private List<BigDecimal> monthlyTotals;
}
