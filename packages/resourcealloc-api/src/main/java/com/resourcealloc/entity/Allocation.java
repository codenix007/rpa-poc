package com.resourcealloc.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "ALLOCATIONS")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Allocation {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "alloc_seq")
    @SequenceGenerator(name = "alloc_seq", sequenceName = "SEQ_ALLOCATION", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "RESOURCE_ID", nullable = false)
    private Resource resource;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PROJECT_ID", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "HOURLY_RATE_ID", nullable = false)
    private HourlyRate hourlyRate;

    @Column(name = "ALLOCATION_YEAR", nullable = false)
    private Integer allocationYear;

    @Column(name = "NOTES", length = 500)
    private String notes;

    @Column(name = "IS_ACTIVE", nullable = false)
    private Boolean isActive = true;

    @OneToMany(mappedBy = "allocation", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("monthNumber ASC")
    @Builder.Default
    private List<AllocationMonth> months = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "CREATED_AT", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;

    @Column(name = "CREATED_BY", length = 100)
    private String createdBy;

    public void setMonthFractions(List<AllocationMonth> newMonths) {
        this.months.clear();
        for (AllocationMonth m : newMonths) {
            m.setAllocation(this);
            this.months.add(m);
        }
    }
}
