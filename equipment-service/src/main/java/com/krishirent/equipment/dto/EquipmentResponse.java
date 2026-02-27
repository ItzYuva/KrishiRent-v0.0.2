package com.krishirent.equipment.dto;

import java.time.LocalDateTime;

public class EquipmentResponse {

    private Long id;
    private String name;
    private String type;
    private String description;
    private Double hourlyRate;
    private Double dailyRate;
    private String brand;
    private Integer modelYear;
    private String condition;
    private String fuelType;
    private String horsepower;
    private Boolean operatorAvailable;
    private String location;
    private String district;
    private String imageUrl;
    private Long ownerId;
    private String ownerName;
    private String status;
    private LocalDateTime maintenanceEndDate;
    private LocalDateTime createdAt;

    public EquipmentResponse() {
    }

    public EquipmentResponse(Long id, String name, String type, String description, Double hourlyRate, Double dailyRate,
            String brand, Integer modelYear, String condition, String fuelType, String horsepower,
            Boolean operatorAvailable, String location, String district, String imageUrl, Long ownerId,
            String ownerName, String status, LocalDateTime maintenanceEndDate, LocalDateTime createdAt) {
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
        this.ownerName = ownerName;
        this.status = status;
        this.maintenanceEndDate = maintenanceEndDate;
        this.createdAt = createdAt;
    }

    public static EquipmentResponseBuilder builder() {
        return new EquipmentResponseBuilder();
    }

    public static class EquipmentResponseBuilder {
        private Long id;
        private String name;
        private String type;
        private String description;
        private Double hourlyRate;
        private Double dailyRate;
        private String brand;
        private Integer modelYear;
        private String condition;
        private String fuelType;
        private String horsepower;
        private Boolean operatorAvailable;
        private String location;
        private String district;
        private String imageUrl;
        private Long ownerId;
        private String ownerName;
        private String status;
        private LocalDateTime maintenanceEndDate;
        private LocalDateTime createdAt;

        public EquipmentResponseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public EquipmentResponseBuilder name(String name) {
            this.name = name;
            return this;
        }

        public EquipmentResponseBuilder type(String type) {
            this.type = type;
            return this;
        }

        public EquipmentResponseBuilder description(String description) {
            this.description = description;
            return this;
        }

        public EquipmentResponseBuilder hourlyRate(Double hourlyRate) {
            this.hourlyRate = hourlyRate;
            return this;
        }

        public EquipmentResponseBuilder dailyRate(Double dailyRate) {
            this.dailyRate = dailyRate;
            return this;
        }

        public EquipmentResponseBuilder brand(String brand) {
            this.brand = brand;
            return this;
        }

        public EquipmentResponseBuilder modelYear(Integer modelYear) {
            this.modelYear = modelYear;
            return this;
        }

        public EquipmentResponseBuilder condition(String condition) {
            this.condition = condition;
            return this;
        }

        public EquipmentResponseBuilder fuelType(String fuelType) {
            this.fuelType = fuelType;
            return this;
        }

        public EquipmentResponseBuilder horsepower(String horsepower) {
            this.horsepower = horsepower;
            return this;
        }

        public EquipmentResponseBuilder operatorAvailable(Boolean operatorAvailable) {
            this.operatorAvailable = operatorAvailable;
            return this;
        }

        public EquipmentResponseBuilder location(String location) {
            this.location = location;
            return this;
        }

        public EquipmentResponseBuilder district(String district) {
            this.district = district;
            return this;
        }

        public EquipmentResponseBuilder imageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
            return this;
        }

        public EquipmentResponseBuilder ownerId(Long ownerId) {
            this.ownerId = ownerId;
            return this;
        }

        public EquipmentResponseBuilder ownerName(String ownerName) {
            this.ownerName = ownerName;
            return this;
        }

        public EquipmentResponseBuilder status(String status) {
            this.status = status;
            return this;
        }

        public EquipmentResponseBuilder maintenanceEndDate(LocalDateTime maintenanceEndDate) {
            this.maintenanceEndDate = maintenanceEndDate;
            return this;
        }

        public EquipmentResponseBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public EquipmentResponse build() {
            return new EquipmentResponse(id, name, type, description, hourlyRate, dailyRate, brand, modelYear,
                    condition, fuelType, horsepower, operatorAvailable, location, district, imageUrl, ownerId,
                    ownerName, status, maintenanceEndDate, createdAt);
        }
    }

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

    public String getType() {
        return type;
    }

    public void setType(String type) {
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

    public String getCondition() {
        return condition;
    }

    public void setCondition(String condition) {
        this.condition = condition;
    }

    public String getFuelType() {
        return fuelType;
    }

    public void setFuelType(String fuelType) {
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

    public String getOwnerName() {
        return ownerName;
    }

    public void setOwnerName(String ownerName) {
        this.ownerName = ownerName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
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
}
