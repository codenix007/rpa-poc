package com.resourcealloc.controller;

import com.resourcealloc.dto.AllocationDTO;
import com.resourcealloc.dto.CapacityDTO;
import com.resourcealloc.service.AllocationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/allocations")
@RequiredArgsConstructor
public class AllocationController {

    private final AllocationService allocationService;

    @GetMapping
    public ResponseEntity<List<AllocationDTO>> getAll(
            @RequestParam(required = false) Long resourceId,
            @RequestParam(required = false) Long projectId) {
        return ResponseEntity.ok(allocationService.getFiltered(resourceId, projectId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AllocationDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(allocationService.getAllocationById(id));
    }

    @PostMapping
    public ResponseEntity<AllocationDTO> create(@Valid @RequestBody AllocationDTO dto) {
        return new ResponseEntity<>(allocationService.createAllocation(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AllocationDTO> update(@PathVariable Long id, @Valid @RequestBody AllocationDTO dto) {
        return ResponseEntity.ok(allocationService.updateAllocation(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        allocationService.deleteAllocation(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/capacity/{resourceId}")
    public ResponseEntity<CapacityDTO> getCapacity(
            @PathVariable Long resourceId,
            @RequestParam(defaultValue = "2026") Integer year) {
        return ResponseEntity.ok(allocationService.getCapacity(resourceId, year));
    }
}
