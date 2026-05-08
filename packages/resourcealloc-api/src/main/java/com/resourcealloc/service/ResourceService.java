package com.resourcealloc.service;

import com.resourcealloc.dto.ResourceDTO;
import com.resourcealloc.entity.Resource;
import com.resourcealloc.exception.DuplicateEntityException;
import com.resourcealloc.exception.ResourceNotFoundException;
import com.resourcealloc.repository.ResourceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResourceService {

    private final ResourceRepository resourceRepository;

    public List<ResourceDTO> getAllResources() {
        return resourceRepository.findByIsActiveTrueOrderByFullNameAsc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ResourceDTO getResourceById(Long id) {
        return toDTO(findOrThrow(id));
    }

    @Transactional
    public ResourceDTO createResource(ResourceDTO dto) {
        if (resourceRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateEntityException("Email already exists: " + dto.getEmail());
        }
        Resource entity = toEntity(dto);
        entity.setIsActive(true);
        Resource saved = resourceRepository.save(entity);
        log.info("Created resource: {} ({})", saved.getFullName(), saved.getId());
        return toDTO(saved);
    }

    @Transactional
    public ResourceDTO updateResource(Long id, ResourceDTO dto) {
        Resource existing = findOrThrow(id);
        existing.setFullName(dto.getFullName());
        existing.setEmployeeId(dto.getEmployeeId());
        existing.setEmail(dto.getEmail());
        existing.setRoleTitle(dto.getRoleTitle());
        existing.setDepartment(dto.getDepartment());
        if (dto.getIsActive() != null) existing.setIsActive(dto.getIsActive());
        Resource saved = resourceRepository.save(existing);
        log.info("Updated resource: {}", saved.getId());
        return toDTO(saved);
    }

    @Transactional
    public void deleteResource(Long id) {
        Resource entity = findOrThrow(id);
        entity.setIsActive(false);
        resourceRepository.save(entity);
        log.info("Soft-deleted resource: {}", id);
    }

    private Resource findOrThrow(Long id) {
        return resourceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Resource not found: " + id));
    }

    private ResourceDTO toDTO(Resource e) {
        return ResourceDTO.builder()
                .id(e.getId())
                .fullName(e.getFullName())
                .employeeId(e.getEmployeeId())
                .email(e.getEmail())
                .roleTitle(e.getRoleTitle())
                .department(e.getDepartment())
                .isActive(e.getIsActive())
                .createdAt(e.getCreatedAt())
                .updatedAt(e.getUpdatedAt())
                .build();
    }

    private Resource toEntity(ResourceDTO d) {
        return Resource.builder()
                .fullName(d.getFullName())
                .employeeId(d.getEmployeeId())
                .email(d.getEmail())
                .roleTitle(d.getRoleTitle())
                .department(d.getDepartment())
                .build();
    }
}
