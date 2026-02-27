package com.krishirent.equipment.controller;

import com.krishirent.equipment.dto.EquipmentRequest;
import com.krishirent.equipment.dto.EquipmentResponse;
import com.krishirent.equipment.dto.EquipmentUpdateRequest;
import com.krishirent.equipment.service.EquipmentService;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/equipment")
public class EquipmentController {

    private final EquipmentService equipmentService;

    public EquipmentController(EquipmentService equipmentService) {
        this.equipmentService = equipmentService;
    }

    @PostMapping
    public ResponseEntity<EquipmentResponse> createEquipment(@RequestBody EquipmentRequest request) {
        EquipmentResponse response = equipmentService.createEquipment(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<EquipmentResponse>> getAllAvailableEquipment() {
        return ResponseEntity.ok(equipmentService.getAllAvailableEquipment());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EquipmentResponse> getEquipmentById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(equipmentService.getEquipmentById(id));
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<List<EquipmentResponse>> getEquipmentByType(@PathVariable("type") String type) {
        return ResponseEntity.ok(equipmentService.getEquipmentByType(type));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EquipmentResponse> updateEquipment(@PathVariable("id") Long id,
            @RequestBody EquipmentUpdateRequest request) {
        return ResponseEntity.ok(equipmentService.updateEquipment(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEquipment(@PathVariable("id") Long id) {
        equipmentService.deleteEquipment(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Void> updateEquipmentStatus(@PathVariable("id") Long id,
            @RequestParam String status) {
        equipmentService.updateEquipmentStatus(id, status);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getEquipmentCount() {
        return ResponseEntity.ok(equipmentService.getEquipmentCount());
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<EquipmentResponse>> getEquipmentByOwner(@PathVariable("ownerId") Long ownerId) {
        return ResponseEntity.ok(equipmentService.getEquipmentByOwner(ownerId));
    }

    @GetMapping("/district/{district}")
    public ResponseEntity<List<EquipmentResponse>> getEquipmentByDistrict(@PathVariable("district") String district) {
        return ResponseEntity.ok(equipmentService.getEquipmentByDistrict(district));
    }

    @GetMapping("/search")
    public ResponseEntity<List<EquipmentResponse>> searchEquipment(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) Double minRate,
            @RequestParam(required = false) Double maxRate) {
        return ResponseEntity.ok(equipmentService.searchEquipment(query, type, district, minRate, maxRate));
    }

    @GetMapping("/count/owner/{ownerId}")
    public ResponseEntity<Long> getEquipmentCountByOwner(@PathVariable("ownerId") Long ownerId) {
        return ResponseEntity.ok(equipmentService.getEquipmentCountByOwner(ownerId));
    }

    @GetMapping("/all")
    public ResponseEntity<List<EquipmentResponse>> getAllEquipment() {
        return ResponseEntity.ok(equipmentService.getAllEquipment());
    }

    @GetMapping("/page")
    public ResponseEntity<Page<EquipmentResponse>> getEquipmentPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(equipmentService.getEquipmentPage(page, size));
    }
}
