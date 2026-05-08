package com.resourcealloc.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "PROJECTS")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "project_seq")
    @SequenceGenerator(name = "project_seq", sequenceName = "SEQ_PROJECT", allocationSize = 1)
    private Long id;

    @Column(name = "PROJECT_NAME", nullable = false, length = 200)
    private String projectName;

    @Column(name = "PROJECT_CODE", nullable = false, unique = true, length = 50)
    private String projectCode;

    @Column(name = "SLT_NAME", nullable = false, length = 200)
    private String sltName;

    @Column(name = "DEPARTMENT", length = 100)
    private String department;

    @Column(name = "STATUS", nullable = false, length = 30)
    private String status;

    @Column(name = "START_DATE")
    private LocalDate startDate;

    @Column(name = "END_DATE")
    private LocalDate endDate;

    @Column(name = "DESCRIPTION", length = 1000)
    private String description;

    @CreationTimestamp
    @Column(name = "CREATED_AT", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;

    @Column(name = "CREATED_BY", length = 100)
    private String createdBy;
}
