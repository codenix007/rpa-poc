package com.resourcealloc.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "HOURLY_RATES")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class HourlyRate {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "rate_seq")
    @SequenceGenerator(name = "rate_seq", sequenceName = "SEQ_HOURLY_RATE", allocationSize = 1)
    private Long id;

    @Column(name = "RATE_VALUE", nullable = false, unique = true, precision = 10, scale = 2)
    private BigDecimal rateValue;

    @Column(name = "RATE_LABEL", length = 50)
    private String rateLabel;

    @Column(name = "IS_ACTIVE", nullable = false)
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(name = "CREATED_AT", updatable = false)
    private LocalDateTime createdAt;
}
