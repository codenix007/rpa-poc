package com.resourcealloc.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class HourlyRateDTO {

    private Long id;

    @NotNull(message = "Rate value is required")
    @DecimalMin(value = "0.01", message = "Rate must be greater than 0")
    private BigDecimal rateValue;

    private String rateLabel;
    private Boolean isActive;
}
