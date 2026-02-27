package com.krishirent.equipment.service;

import com.krishirent.equipment.dto.EquipmentRequest;
import com.krishirent.equipment.dto.EquipmentResponse;
import com.krishirent.equipment.dto.EquipmentUpdateRequest;
import org.springframework.data.domain.Page;

import java.util.List;

public interface EquipmentService {

    EquipmentResponse createEquipment(EquipmentRequest request);

    List<EquipmentResponse> getAllAvailableEquipment();

    EquipmentResponse getEquipmentById(Long id);

    List<EquipmentResponse> getEquipmentByType(String type);

    EquipmentResponse updateEquipment(Long id, EquipmentUpdateRequest request);

    void deleteEquipment(Long id);

    void updateEquipmentStatus(Long id, String status);

    long getEquipmentCount();

    List<EquipmentResponse> getEquipmentByOwner(Long ownerId);

    List<EquipmentResponse> getEquipmentByDistrict(String district);

    List<EquipmentResponse> searchEquipment(String query, String type, String district, Double minRate, Double maxRate);

    long getEquipmentCountByOwner(Long ownerId);

    List<EquipmentResponse> getAllEquipment();

    Page<EquipmentResponse> getEquipmentPage(int page, int size);
}
