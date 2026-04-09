package com.resourcealloc.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class ResourceDTO {

    private Long id;

    @NotBlank(message = "Full name is required")
    @Size(max = 200)
    private String fullName;

    @Size(max = 50)
    private String employeeId;

    @NotBlank(message = "Email is required")
    @Email
    private String email;

    @NotBlank(message = "Role title is required")
    @Size(max = 150)
    private String roleTitle;

    @Size(max = 100)
    private String department;

    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
