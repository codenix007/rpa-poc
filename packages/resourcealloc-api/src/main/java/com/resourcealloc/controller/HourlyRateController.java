package com.resourcealloc.controller;

import com.resourcealloc.dto.HourlyRateDTO;
import com.resourcealloc.service.HourlyRateService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hourly-rates")
@RequiredArgsConstructor
public class HourlyRateController {

    private final HourlyRateService hourlyRateService;

    @GetMapping
    public ResponseEntity<List<HourlyRateDTO>> getAll() {
        return ResponseEntity.ok(hourlyRateService.getAllActiveRates());
    }

    @PostMapping
    public ResponseEntity<HourlyRateDTO> create(@Valid @RequestBody HourlyRateDTO dto) {
        return new ResponseEntity<>(hourlyRateService.createRate(dto), HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        hourlyRateService.deleteRate(id);
        return ResponseEntity.noContent().build();
    }
}
