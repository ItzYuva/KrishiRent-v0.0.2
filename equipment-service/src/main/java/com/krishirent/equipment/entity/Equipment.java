package com.krishirent.equipment.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "equipment")
public class Equipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EquipmentType type;

    private String description;

    @Column(nullable = false)
    private Double hourlyRate;

    private Double dailyRate;

    private String brand;

    private Integer modelYear;

    @Enumerated(EnumType.STRING)
    private EquipmentCondition condition;

    @Enumerated(EnumType.STRING)
    private FuelType fuelType;

    private String horsepower;

    @Column(nullable = false)
    private Boolean operatorAvailable = false;

    @Column(nullable = false)
    private String location;

    @Column(nullable = false)
    private String district;

    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    @Column(nullable = false)
    private Long ownerId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EquipmentStatus status;

    private LocalDateTime maintenanceEndDate;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.dailyRate == null && this.hourlyRate != null) {
            this.dailyRate = this.hourlyRate * 8;
        }
        if (this.operatorAvailable == null) {
            this.operatorAvailable = false;
        }
    }

    // No-args constructor
    public Equipment() {
    }

    // All-args constructor
    public Equipment(Long id, String name, EquipmentType type, String description, Double hourlyRate, Double dailyRate,
            String brand, Integer modelYear, EquipmentCondition condition, FuelType fuelType, String horsepower,
            Boolean operatorAvailable, String location, String district, String imageUrl, Long ownerId,
            EquipmentStatus status, LocalDateTime maintenanceEndDate, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.description = description;
        this.hourlyRate = hourlyRate;
        this.dailyRate = dailyRate;
        this.brand = brand;
        this.modelYear = modelYear;
        this.condition = condition;
        this.fuelType = fuelType;
        this.horsepower = horsepower;
        this.operatorAvailable = operatorAvailable;
        this.location = location;
        this.district = district;
        this.imageUrl = imageUrl;
        this.ownerId = ownerId;
        this.status = status;
        this.maintenanceEndDate = maintenanceEndDate;
        this.createdAt = createdAt;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public EquipmentType getType() {
        return type;
    }

    public void setType(EquipmentType type) {
        this.type = type;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getHourlyRate() {
        return hourlyRate;
    }

    public void setHourlyRate(Double hourlyRate) {
        this.hourlyRate = hourlyRate;
    }

    public Double getDailyRate() {
        return dailyRate;
    }

    public void setDailyRate(Double dailyRate) {
        this.dailyRate = dailyRate;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public Integer getModelYear() {
        return modelYear;
    }

    public void setModelYear(Integer modelYear) {
        this.modelYear = modelYear;
    }

    public EquipmentCondition getCondition() {
        return condition;
    }

    public void setCondition(EquipmentCondition condition) {
        this.condition = condition;
    }

    public FuelType getFuelType() {
        return fuelType;
    }

    public void setFuelType(FuelType fuelType) {
        this.fuelType = fuelType;
    }

    public String getHorsepower() {
        return horsepower;
    }

    public void setHorsepower(String horsepower) {
        this.horsepower = horsepower;
    }

    public Boolean getOperatorAvailable() {
        return operatorAvailable;
    }

    public void setOperatorAvailable(Boolean operatorAvailable) {
        this.operatorAvailable = operatorAvailable;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public EquipmentStatus getStatus() {
        return status;
    }

    public void setStatus(EquipmentStatus status) {
        this.status = status;
    }

    public LocalDateTime getMaintenanceEndDate() {
        return maintenanceEndDate;
    }

    public void setMaintenanceEndDate(LocalDateTime maintenanceEndDate) {
        this.maintenanceEndDate = maintenanceEndDate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    // toString
    @Override
    public String toString() {
        return "Equipment{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", type=" + type +
                ", hourlyRate=" + hourlyRate +
                ", ownerId=" + ownerId +
                ", status=" + status +
                '}';
    }

    // Builder pattern
    public static EquipmentBuilder builder() {
        return new EquipmentBuilder();
    }

    public static class EquipmentBuilder {
        private Long id;
        private String name;
        private EquipmentType type;
        private String description;
        private Double hourlyRate;
        private Double dailyRate;
        private String brand;
        private Integer modelYear;
        private EquipmentCondition condition;
        private FuelType fuelType;
        private String horsepower;
        private Boolean operatorAvailable;
        private String location;
        private String district;
        private String imageUrl;
        private Long ownerId;
        private EquipmentStatus status;
        private LocalDateTime maintenanceEndDate;
        private LocalDateTime createdAt;

        EquipmentBuilder() {
        }

        public EquipmentBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public EquipmentBuilder name(String name) {
            this.name = name;
            return this;
        }

        public EquipmentBuilder type(EquipmentType type) {
            this.type = type;
            return this;
        }

        public EquipmentBuilder description(String description) {
            this.description = description;
            return this;
        }

        public EquipmentBuilder hourlyRate(Double hourlyRate) {
            this.hourlyRate = hourlyRate;
            return this;
        }

        public EquipmentBuilder dailyRate(Double dailyRate) {
            this.dailyRate = dailyRate;
            return this;
        }

        public EquipmentBuilder brand(String brand) {
            this.brand = brand;
            return this;
        }

        public EquipmentBuilder modelYear(Integer modelYear) {
            this.modelYear = modelYear;
            return this;
        }

        public EquipmentBuilder condition(EquipmentCondition condition) {
            this.condition = condition;
            return this;
        }

        public EquipmentBuilder fuelType(FuelType fuelType) {
            this.fuelType = fuelType;
            return this;
        }

        public EquipmentBuilder horsepower(String horsepower) {
            this.horsepower = horsepower;
            return this;
        }

        public EquipmentBuilder operatorAvailable(Boolean operatorAvailable) {
            this.operatorAvailable = operatorAvailable;
            return this;
        }

        public EquipmentBuilder location(String location) {
            this.location = location;
            return this;
        }

        public EquipmentBuilder district(String district) {
            this.district = district;
            return this;
        }

        public EquipmentBuilder imageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
            return this;
        }

        public EquipmentBuilder ownerId(Long ownerId) {
            this.ownerId = ownerId;
            return this;
        }

        public EquipmentBuilder status(EquipmentStatus status) {
            this.status = status;
            return this;
        }

        public EquipmentBuilder maintenanceEndDate(LocalDateTime maintenanceEndDate) {
            this.maintenanceEndDate = maintenanceEndDate;
            return this;
        }

        public EquipmentBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public Equipment build() {
            return new Equipment(id, name, type, description, hourlyRate, dailyRate, brand, modelYear, condition,
                    fuelType, horsepower, operatorAvailable, location, district, imageUrl, ownerId, status,
                    maintenanceEndDate, createdAt);
        }
    }
}
