package com.resourcealloc.repository;

import com.resourcealloc.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findByStatusOrderByProjectNameAsc(String status);

    boolean existsByProjectCode(String projectCode);
}
