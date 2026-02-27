package com.krishirent.equipment.dataloader;

import com.krishirent.equipment.entity.Equipment;
import com.krishirent.equipment.entity.EquipmentStatus;
import com.krishirent.equipment.entity.EquipmentType;
import com.krishirent.equipment.entity.FuelType;
import com.krishirent.equipment.repository.EquipmentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

        private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(DataLoader.class);

        private final EquipmentRepository equipmentRepository;

        public DataLoader(EquipmentRepository equipmentRepository) {
                this.equipmentRepository = equipmentRepository;
        }

        @Override
        public void run(String... args) {
                if (equipmentRepository.count() == 0) {
                        equipmentRepository.save(Equipment.builder()
                                        .name("John Deere 5310")
                                        .type(EquipmentType.TRACTOR)
                                        .hourlyRate(600.0)
                                        .dailyRate(4800.0)
                                        .district("Nashik")
                                        .location("Panchavati")
                                        .ownerId(4L)
                                        .fuelType(FuelType.DIESEL)
                                        .horsepower("55HP")
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Mahindra 575 DI")
                                        .type(EquipmentType.TRACTOR)
                                        .hourlyRate(500.0)
                                        .dailyRate(4000.0)
                                        .district("Pune")
                                        .location("Hadapsar")
                                        .ownerId(4L)
                                        .fuelType(FuelType.DIESEL)
                                        .horsepower("45HP")
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Kubota DC-70")
                                        .type(EquipmentType.HARVESTER)
                                        .hourlyRate(1200.0)
                                        .dailyRate(9600.0)
                                        .district("Kolhapur")
                                        .location("Panhala")
                                        .ownerId(5L)
                                        .fuelType(FuelType.DIESEL)
                                        .horsepower("70HP")
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Massey Ferguson 9500")
                                        .type(EquipmentType.HARVESTER)
                                        .hourlyRate(1000.0)
                                        .dailyRate(8000.0)
                                        .district("Nashik")
                                        .location("Sinnar")
                                        .ownerId(4L)
                                        .fuelType(FuelType.DIESEL)
                                        .horsepower("60HP")
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Kirloskar Pump 5HP")
                                        .type(EquipmentType.PUMP)
                                        .hourlyRate(150.0)
                                        .dailyRate(1200.0)
                                        .district("Ahmednagar")
                                        .location("Shrirampur")
                                        .ownerId(5L)
                                        .fuelType(FuelType.ELECTRIC)
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Mahindra Plough 3-Bottom")
                                        .type(EquipmentType.PLOUGH)
                                        .hourlyRate(300.0)
                                        .dailyRate(2400.0)
                                        .district("Pune")
                                        .location("Baramati")
                                        .ownerId(4L)
                                        .fuelType(FuelType.NA)
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Aspee Sprayer HTP")
                                        .type(EquipmentType.SPRAYER)
                                        .hourlyRate(200.0)
                                        .dailyRate(1600.0)
                                        .district("Nashik")
                                        .location("Malegaon")
                                        .ownerId(5L)
                                        .fuelType(FuelType.PETROL)
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Dasmesh Seed Drill")
                                        .type(EquipmentType.SEEDER)
                                        .hourlyRate(400.0)
                                        .dailyRate(3200.0)
                                        .district("Kolhapur")
                                        .location("Ichalkaranji")
                                        .ownerId(4L)
                                        .fuelType(FuelType.NA)
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Rajkumar Thresher")
                                        .type(EquipmentType.THRESHER)
                                        .hourlyRate(350.0)
                                        .dailyRate(2800.0)
                                        .district("Ahmednagar")
                                        .location("Rahuri")
                                        .ownerId(5L)
                                        .fuelType(FuelType.DIESEL)
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Jain Drip Irrigation Kit")
                                        .type(EquipmentType.IRRIGATION)
                                        .hourlyRate(100.0)
                                        .dailyRate(800.0)
                                        .district("Pune")
                                        .location("Kothrud")
                                        .ownerId(4L)
                                        .fuelType(FuelType.ELECTRIC)
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Sonalika DI-47")
                                        .type(EquipmentType.TRACTOR)
                                        .hourlyRate(550.0)
                                        .dailyRate(4400.0)
                                        .district("Nashik")
                                        .location("Ozar")
                                        .ownerId(5L)
                                        .fuelType(FuelType.DIESEL)
                                        .horsepower("47HP")
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        equipmentRepository.save(Equipment.builder()
                                        .name("Swaraj 744 FE")
                                        .type(EquipmentType.TRACTOR)
                                        .hourlyRate(480.0)
                                        .dailyRate(3840.0)
                                        .district("Kolhapur")
                                        .location("Gadhinglaj")
                                        .ownerId(4L)
                                        .fuelType(FuelType.DIESEL)
                                        .horsepower("44HP")
                                        .status(EquipmentStatus.AVAILABLE)
                                        .build());

                        log.info("Equipment DataLoader: 12 sample equipment loaded successfully");
                }
        }
}
