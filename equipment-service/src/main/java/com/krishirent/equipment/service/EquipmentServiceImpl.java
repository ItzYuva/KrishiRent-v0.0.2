package com.krishirent.equipment.service;

import com.krishirent.equipment.dto.EquipmentRequest;
import com.krishirent.equipment.dto.EquipmentResponse;
import com.krishirent.equipment.dto.EquipmentUpdateRequest;
import com.krishirent.equipment.entity.Equipment;
import com.krishirent.equipment.entity.EquipmentCondition;
import com.krishirent.equipment.entity.EquipmentStatus;
import com.krishirent.equipment.entity.EquipmentType;
import com.krishirent.equipment.entity.FuelType;
import com.krishirent.equipment.exception.ActiveBookingExistsException;
import com.krishirent.equipment.exception.EquipmentNotFoundException;
import com.krishirent.equipment.feign.BookingServiceClient;
import com.krishirent.equipment.feign.UserServiceClient;
import com.krishirent.equipment.repository.EquipmentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class EquipmentServiceImpl implements EquipmentService {

    private final EquipmentRepository equipmentRepository;
    private final UserServiceClient userServiceClient;
    private final BookingServiceClient bookingServiceClient;

    public EquipmentServiceImpl(EquipmentRepository equipmentRepository,
            UserServiceClient userServiceClient,
            BookingServiceClient bookingServiceClient) {
        this.equipmentRepository = equipmentRepository;
        this.userServiceClient = userServiceClient;
        this.bookingServiceClient = bookingServiceClient;
    }

    @Override
    public EquipmentResponse createEquipment(EquipmentRequest request) {
        Equipment equipment = Equipment.builder()
                .name(request.getName())
                .type(request.getType() != null ? EquipmentType.valueOf(request.getType().toUpperCase())
                        : EquipmentType.TRACTOR)
                .description(request.getDescription())
                .hourlyRate(request.getHourlyRate())
                .dailyRate(request.getDailyRate())
                .brand(request.getBrand())
                .modelYear(request.getModelYear())
                .condition(request.getCondition() != null
                        ? EquipmentCondition.valueOf(request.getCondition().toUpperCase())
                        : null)
                .fuelType(request.getFuelType() != null ? FuelType.valueOf(request.getFuelType().toUpperCase()) : null)
                .horsepower(request.getHorsepower())
                .operatorAvailable(request.getOperatorAvailable() != null ? request.getOperatorAvailable() : false)
                .location(request.getLocation())
                .district(request.getDistrict())
                .imageUrl(request.getImageUrl())
                .ownerId(request.getOwnerId())
                .status(EquipmentStatus.AVAILABLE)
                .build();

        Equipment saved = equipmentRepository.save(equipment);
        return mapToResponse(saved);
    }

    @Override
    public List<EquipmentResponse> getAllAvailableEquipment() {
        return equipmentRepository.findByStatusOrderByCreatedAtDesc(EquipmentStatus.AVAILABLE)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public EquipmentResponse getEquipmentById(Long id) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment not found with id: " + id));

        EquipmentResponse response = mapToResponse(equipment);

        try {
            Map<String, Object> owner = userServiceClient.getUserById(equipment.getOwnerId());
            response.setOwnerName((String) owner.get("fullName"));
        } catch (Exception e) {
            response.setOwnerName("Unknown");
        }

        return response;
    }

    @Override
    public List<EquipmentResponse> getEquipmentByType(String type) {
        EquipmentType equipmentType = EquipmentType.valueOf(type.toUpperCase());
        return equipmentRepository.findByTypeAndStatusOrderByCreatedAtDesc(equipmentType, EquipmentStatus.AVAILABLE)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public EquipmentResponse updateEquipment(Long id, EquipmentUpdateRequest request) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment not found with id: " + id));

        if (request.getName() != null) {
            equipment.setName(request.getName());
        }
        if (request.getType() != null) {
            equipment.setType(EquipmentType.valueOf(request.getType().toUpperCase()));
        }
        if (request.getDescription() != null) {
            equipment.setDescription(request.getDescription());
        }
        if (request.getHourlyRate() != null) {
            equipment.setHourlyRate(request.getHourlyRate());
        }
        if (request.getLocation() != null) {
            equipment.setLocation(request.getLocation());
        }
        if (request.getDistrict() != null) {
            equipment.setDistrict(request.getDistrict());
        }
        if (request.getImageUrl() != null) {
            equipment.setImageUrl(request.getImageUrl());
        }
        // If daily rate changes when hourly changes, could be implemented here. For now
        // rely on initial set unless explicitly passed.
        if (request.getStatus() != null) {
            EquipmentStatus newStatus = EquipmentStatus.valueOf(request.getStatus().toUpperCase());
            equipment.setStatus(newStatus);
            if (newStatus == EquipmentStatus.MAINTENANCE && request.getMaintenanceEndDate() != null) {
                equipment.setMaintenanceEndDate(LocalDateTime.parse(request.getMaintenanceEndDate()));
            } else if (newStatus == EquipmentStatus.AVAILABLE) {
                equipment.setMaintenanceEndDate(null);
            }
        }

        Equipment updated = equipmentRepository.save(equipment);
        return mapToResponse(updated);
    }

    @Override
    public void deleteEquipment(Long id) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment not found with id: " + id));

        try {
            List<Map<String, Object>> bookings = bookingServiceClient.getBookingsByEquipment(id);
            boolean hasActiveBookings = bookings.stream()
                    .anyMatch(b -> "CONFIRMED".equals(b.get("status")) || "ACTIVE".equals(b.get("status")));
            if (hasActiveBookings) {
                throw new ActiveBookingExistsException("Cannot delete equipment with active bookings");
            }
        } catch (ActiveBookingExistsException e) {
            throw e;
        } catch (Exception e) {
            // fallthrough
        }

        equipmentRepository.delete(equipment);
    }

    @Override
    public void updateEquipmentStatus(Long id, String status) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment not found with id: " + id));
        equipment.setStatus(EquipmentStatus.valueOf(status.toUpperCase()));
        equipmentRepository.save(equipment);
    }

    @Override
    public long getEquipmentCount() {
        return equipmentRepository.count();
    }

    @Override
    public List<EquipmentResponse> getEquipmentByOwner(Long ownerId) {
        return equipmentRepository.findByOwnerIdOrderByCreatedAtDesc(ownerId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<EquipmentResponse> getEquipmentByDistrict(String district) {
        return equipmentRepository.findByDistrictAndStatusOrderByCreatedAtDesc(district, EquipmentStatus.AVAILABLE)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<EquipmentResponse> searchEquipment(String query, String type, String district, Double minRate,
            Double maxRate) {
        EquipmentType eType = (type != null && !type.isEmpty()) ? EquipmentType.valueOf(type.toUpperCase()) : null;
        return equipmentRepository.searchEquipment(query, eType, district, minRate, maxRate, EquipmentStatus.AVAILABLE)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public long getEquipmentCountByOwner(Long ownerId) {
        return equipmentRepository.countByOwnerId(ownerId);
    }

    @Override
    public List<EquipmentResponse> getAllEquipment() {
        return equipmentRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public Page<EquipmentResponse> getEquipmentPage(int page, int size) {
        return equipmentRepository.findAll(PageRequest.of(page, size))
                .map(this::mapToResponse);
    }

    private EquipmentResponse mapToResponse(Equipment equipment) {
        return EquipmentResponse.builder()
                .id(equipment.getId())
                .name(equipment.getName())
                .type(equipment.getType().name())
                .description(equipment.getDescription())
                .hourlyRate(equipment.getHourlyRate())
                .dailyRate(equipment.getDailyRate() != null ? equipment.getDailyRate() : equipment.getHourlyRate() * 8)
                .brand(equipment.getBrand())
                .modelYear(equipment.getModelYear())
                .condition(equipment.getCondition() != null ? equipment.getCondition().name() : null)
                .fuelType(equipment.getFuelType() != null ? equipment.getFuelType().name() : null)
                .horsepower(equipment.getHorsepower())
                .operatorAvailable(equipment.getOperatorAvailable())
                .location(equipment.getLocation())
                .district(equipment.getDistrict())
                .imageUrl(equipment.getImageUrl())
                .ownerId(equipment.getOwnerId())
                .status(equipment.getStatus().name())
                .maintenanceEndDate(equipment.getMaintenanceEndDate())
                .createdAt(equipment.getCreatedAt())
                .build();
    }
}
