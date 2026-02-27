package com.krishirent.equipment.dto;

public class EquipmentRequest {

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
    private String maintenanceEndDate;

    public EquipmentRequest() {
    }

    public EquipmentRequest(String name, String type, String description, Double hourlyRate, Double dailyRate,
            String brand, Integer modelYear, String condition, String fuelType, String horsepower,
            Boolean operatorAvailable, String location, String district, String imageUrl, Long ownerId) {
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
    }

    public static EquipmentRequestBuilder builder() {
        return new EquipmentRequestBuilder();
    }

    public static class EquipmentRequestBuilder {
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

        public EquipmentRequestBuilder name(String name) {
            this.name = name;
            return this;
        }

        public EquipmentRequestBuilder type(String type) {
            this.type = type;
            return this;
        }

        public EquipmentRequestBuilder description(String description) {
            this.description = description;
            return this;
        }

        public EquipmentRequestBuilder hourlyRate(Double hourlyRate) {
            this.hourlyRate = hourlyRate;
            return this;
        }

        public EquipmentRequestBuilder dailyRate(Double dailyRate) {
            this.dailyRate = dailyRate;
            return this;
        }

        public EquipmentRequestBuilder brand(String brand) {
            this.brand = brand;
            return this;
        }

        public EquipmentRequestBuilder modelYear(Integer modelYear) {
            this.modelYear = modelYear;
            return this;
        }

        public EquipmentRequestBuilder condition(String condition) {
            this.condition = condition;
            return this;
        }

        public EquipmentRequestBuilder fuelType(String fuelType) {
            this.fuelType = fuelType;
            return this;
        }

        public EquipmentRequestBuilder horsepower(String horsepower) {
            this.horsepower = horsepower;
            return this;
        }

        public EquipmentRequestBuilder operatorAvailable(Boolean operatorAvailable) {
            this.operatorAvailable = operatorAvailable;
            return this;
        }

        public EquipmentRequestBuilder location(String location) {
            this.location = location;
            return this;
        }

        public EquipmentRequestBuilder district(String district) {
            this.district = district;
            return this;
        }

        public EquipmentRequestBuilder imageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
            return this;
        }

        public EquipmentRequestBuilder ownerId(Long ownerId) {
            this.ownerId = ownerId;
            return this;
        }

        public EquipmentRequest build() {
            return new EquipmentRequest(name, type, description, hourlyRate, dailyRate, brand, modelYear, condition,
                    fuelType, horsepower, operatorAvailable, location, district, imageUrl, ownerId);
        }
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

    public String getMaintenanceEndDate() {
        return maintenanceEndDate;
    }

    public void setMaintenanceEndDate(String maintenanceEndDate) {
        this.maintenanceEndDate = maintenanceEndDate;
    }
}
