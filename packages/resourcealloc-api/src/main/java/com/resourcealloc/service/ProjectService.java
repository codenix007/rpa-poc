package com.resourcealloc.service;

import com.resourcealloc.dto.ProjectDTO;
import com.resourcealloc.entity.Project;
import com.resourcealloc.exception.DuplicateEntityException;
import com.resourcealloc.exception.ResourceNotFoundException;
import com.resourcealloc.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectService {

    private final ProjectRepository projectRepository;

    public List<ProjectDTO> getAllProjects() {
        return projectRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ProjectDTO getProjectById(Long id) {
        return toDTO(findOrThrow(id));
    }

    @Transactional
    public ProjectDTO createProject(ProjectDTO dto) {
        if (projectRepository.existsByProjectCode(dto.getProjectCode())) {
            throw new DuplicateEntityException("Project code already exists: " + dto.getProjectCode());
        }
        Project entity = toEntity(dto);
        if (entity.getStatus() == null) entity.setStatus("ACTIVE");
        entity.setCreatedBy("SYSTEM");
        Project saved = projectRepository.save(entity);
        log.info("Created project: {} ({})", saved.getProjectName(), saved.getId());
        return toDTO(saved);
    }

    @Transactional
    public ProjectDTO updateProject(Long id, ProjectDTO dto) {
        Project existing = findOrThrow(id);
        existing.setProjectName(dto.getProjectName());
        existing.setSltName(dto.getSltName());
        existing.setDepartment(dto.getDepartment());
        existing.setStatus(dto.getStatus());
        existing.setStartDate(dto.getStartDate());
        existing.setEndDate(dto.getEndDate());
        existing.setDescription(dto.getDescription());
        Project saved = projectRepository.save(existing);
        log.info("Updated project: {}", saved.getId());
        return toDTO(saved);
    }

    @Transactional
    public void deleteProject(Long id) {
        Project entity = findOrThrow(id);
        projectRepository.delete(entity);
        log.info("Deleted project: {}", id);
    }

    private Project findOrThrow(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + id));
    }

    private ProjectDTO toDTO(Project e) {
        return ProjectDTO.builder()
                .id(e.getId())
                .projectName(e.getProjectName())
                .projectCode(e.getProjectCode())
                .sltName(e.getSltName())
                .department(e.getDepartment())
                .status(e.getStatus())
                .startDate(e.getStartDate())
                .endDate(e.getEndDate())
                .description(e.getDescription())
                .createdAt(e.getCreatedAt())
                .updatedAt(e.getUpdatedAt())
                .build();
    }

    private Project toEntity(ProjectDTO d) {
        return Project.builder()
                .projectName(d.getProjectName())
                .projectCode(d.getProjectCode())
                .sltName(d.getSltName())
                .department(d.getDepartment())
                .status(d.getStatus())
                .startDate(d.getStartDate())
                .endDate(d.getEndDate())
                .description(d.getDescription())
                .build();
    }
}
