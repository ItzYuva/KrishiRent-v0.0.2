package com.krishirent.equipment.repository;

import com.krishirent.equipment.entity.Equipment;
import com.krishirent.equipment.entity.EquipmentStatus;
import com.krishirent.equipment.entity.EquipmentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

    List<Equipment> findByStatusOrderByCreatedAtDesc(EquipmentStatus status);

    List<Equipment> findByTypeAndStatusOrderByCreatedAtDesc(EquipmentType type, EquipmentStatus status);

    List<Equipment> findByDistrictAndStatusOrderByCreatedAtDesc(String district, EquipmentStatus status);

    long countByStatus(EquipmentStatus status);

    List<Equipment> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    long countByOwnerId(Long ownerId);

    @org.springframework.data.jpa.repository.Query("SELECT e FROM Equipment e WHERE " +
            "(:query IS NULL OR :query = '' OR LOWER(e.name) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
            "(:type IS NULL OR e.type = :type) AND " +
            "(:district IS NULL OR :district = '' OR e.district = :district) AND " +
            "(:minRate IS NULL OR e.hourlyRate >= :minRate) AND " +
            "(:maxRate IS NULL OR e.hourlyRate <= :maxRate) AND " +
            "e.status = :status")
    List<Equipment> searchEquipment(@org.springframework.data.repository.query.Param("query") String query,
            @org.springframework.data.repository.query.Param("type") EquipmentType type,
            @org.springframework.data.repository.query.Param("district") String district,
            @org.springframework.data.repository.query.Param("minRate") Double minRate,
            @org.springframework.data.repository.query.Param("maxRate") Double maxRate,
            @org.springframework.data.repository.query.Param("status") EquipmentStatus status);

    org.springframework.data.domain.Page<Equipment> findAll(org.springframework.data.domain.Pageable pageable);
}
