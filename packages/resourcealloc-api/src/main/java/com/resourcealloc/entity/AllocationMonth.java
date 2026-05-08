package com.resourcealloc.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "ALLOCATION_MONTHS")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class AllocationMonth {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "am_seq")
    @SequenceGenerator(name = "am_seq", sequenceName = "SEQ_ALLOC_MONTH", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ALLOCATION_ID", nullable = false)
    private Allocation allocation;

    @Column(name = "MONTH_NUMBER", nullable = false)
    private Integer monthNumber;

    @Column(name = "FRACTION", nullable = false, precision = 3, scale = 2)
    private BigDecimal fraction;
}
