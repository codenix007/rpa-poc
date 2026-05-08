package com.resourcealloc.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class ProjectDTO {

    private Long id;

    @NotBlank(message = "Project name is required")
    @Size(max = 200)
    private String projectName;

    @NotBlank(message = "Project code is required")
    @Size(max = 50)
    private String projectCode;

    @NotBlank(message = "SLT name is required")
    @Size(max = 200)
    private String sltName;

    @Size(max = 100)
    private String department;

    private String status;
    private LocalDate startDate;
    private LocalDate endDate;

    @Size(max = 1000)
    private String description;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
