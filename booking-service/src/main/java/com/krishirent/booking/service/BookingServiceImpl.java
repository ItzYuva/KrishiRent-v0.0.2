package com.krishirent.booking.service;

import com.krishirent.booking.dto.*;
import com.krishirent.booking.entity.Booking;
import com.krishirent.booking.entity.BookingStatus;
import com.krishirent.booking.exception.*;
import com.krishirent.booking.feign.EquipmentServiceClient;
import com.krishirent.booking.feign.PaymentServiceClient;
import com.krishirent.booking.feign.UserServiceClient;
import com.krishirent.booking.repository.BookingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class BookingServiceImpl implements BookingService {

    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(BookingServiceImpl.class);

    private final BookingRepository bookingRepository;
    private final EquipmentServiceClient equipmentServiceClient;
    private final UserServiceClient userServiceClient;
    private final PaymentServiceClient paymentServiceClient;

    public BookingServiceImpl(BookingRepository bookingRepository,
            EquipmentServiceClient equipmentServiceClient,
            UserServiceClient userServiceClient,
            PaymentServiceClient paymentServiceClient) {
        this.bookingRepository = bookingRepository;
        this.equipmentServiceClient = equipmentServiceClient;
        this.userServiceClient = userServiceClient;
        this.paymentServiceClient = paymentServiceClient;
    }

    @Override
    public BookingResponse getBookingById(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with id: " + id));
        return mapToResponseWithEquipmentName(booking);
    }

    @Override
    public AvailabilityResponse checkAvailability(Long equipmentId, LocalDateTime startDateTime,
            LocalDateTime endDateTime) {
        Map<String, Object> equipment = equipmentServiceClient.getEquipmentById(equipmentId);

        String equipmentStatus = (String) equipment.get("status");
        if (!"AVAILABLE".equals(equipmentStatus)) {
            return AvailabilityResponse.builder()
                    .available(false)
                    .reason("Equipment is not available for booking. Current status: " + equipmentStatus)
                    .build();
        }

        String equipmentType = (String) equipment.get("type");

        if (isHeavyEquipment(equipmentType)) {
            LocalTime startTime = startDateTime.toLocalTime();
            LocalTime endTime = endDateTime.toLocalTime();
            if (startTime.isBefore(LocalTime.of(6, 0)) || endTime.isAfter(LocalTime.of(20, 0))) {
                return AvailabilityResponse.builder()
                        .available(false)
                        .reason("Heavy equipment (TRACTOR/HARVESTER) can only be booked between 06:00 and 20:00")
                        .build();
            }
        }

        LocalDateTime startWithBuffer = startDateTime.minusHours(1);
        LocalDateTime endWithBuffer = endDateTime.plusHours(1);

        List<Booking> overlapping = bookingRepository.findOverlappingBookings(
                equipmentId,
                java.util.Arrays.asList(BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.ACTIVE),
                startWithBuffer, endWithBuffer);

        if (!overlapping.isEmpty()) {
            return AvailabilityResponse.builder()
                    .available(false)
                    .reason("Equipment is already booked during this time slot (including 1-hour transit buffer)")
                    .build();
        }

        return AvailabilityResponse.builder()
                .available(true)
                .reason("Equipment is available for the requested time slot")
                .build();
    }

    @Override
    public CostBreakdownResponse calculateCost(Long equipmentId, LocalDateTime startDateTime,
            LocalDateTime endDateTime) {
        Map<String, Object> equipment = equipmentServiceClient.getEquipmentById(equipmentId);
        Double hourlyRate = ((Number) equipment.get("hourlyRate")).doubleValue();
        Double dailyRate = equipment.containsKey("dailyRate") && equipment.get("dailyRate") != null
                ? ((Number) equipment.get("dailyRate")).doubleValue()
                : null;

        double totalHours = Duration.between(startDateTime, endDateTime).toMinutes() / 60.0;
        double baseCost = calculateBaseCost(totalHours, hourlyRate, dailyRate);
        double platformFee = Math.round(baseCost * 0.05 * 100.0) / 100.0;
        double totalCost = Math.round((baseCost + platformFee) * 100.0) / 100.0;

        return CostBreakdownResponse.builder()
                .hours(totalHours)
                .baseRate(hourlyRate)
                .baseCost(baseCost)
                .platformFee(platformFee)
                .totalCost(totalCost)
                .build();
    }

    @Override
    @Transactional
    public BookingResponse createBooking(BookingRequest request) {
        LocalDateTime now = LocalDateTime.now();

        double totalHours = Duration.between(request.getStartDateTime(), request.getEndDateTime()).toMinutes() / 60.0;
        if (totalHours < 2) {
            throw new InvalidBookingException(
                    "Minimum booking duration is 2 hours. Requested: " + totalHours + " hours");
        }

        if (totalHours > 72) {
            throw new InvalidBookingException(
                    "Maximum booking duration is 72 hours. Requested: " + totalHours + " hours");
        }

        if (request.getStartDateTime().isBefore(now.plusHours(2))) {
            throw new InvalidBookingException("Booking must be placed at least 2 hours in advance from current time");
        }

        Map<String, Object> equipment = equipmentServiceClient.getEquipmentById(request.getEquipmentId());

        String equipmentStatus = (String) equipment.get("status");
        if (!"AVAILABLE".equals(equipmentStatus)) {
            throw new InvalidBookingException(
                    "Equipment is not available for booking. Current status: " + equipmentStatus);
        }

        String equipmentType = (String) equipment.get("type");
        Double hourlyRate = ((Number) equipment.get("hourlyRate")).doubleValue();
        Double dailyRate = equipment.containsKey("dailyRate") && equipment.get("dailyRate") != null
                ? ((Number) equipment.get("dailyRate")).doubleValue()
                : null;
        Long ownerId = ((Number) equipment.get("ownerId")).longValue();

        userServiceClient.getUserById(request.getFarmerId());

        if (isHeavyEquipment(equipmentType)) {
            LocalTime startTime = request.getStartDateTime().toLocalTime();
            LocalTime endTime = request.getEndDateTime().toLocalTime();
            if (startTime.isBefore(LocalTime.of(6, 0)) || endTime.isAfter(LocalTime.of(20, 0))) {
                throw new InvalidBookingException(
                        "Heavy equipment (TRACTOR/HARVESTER) can only be booked between 06:00 and 20:00");
            }
        }

        LocalDateTime startWithBuffer = request.getStartDateTime().minusHours(1);
        LocalDateTime endWithBuffer = request.getEndDateTime().plusHours(1);

        List<Booking> overlapping = bookingRepository.findOverlappingBookings(
                request.getEquipmentId(),
                java.util.Arrays.asList(BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.ACTIVE),
                startWithBuffer, endWithBuffer);

        if (!overlapping.isEmpty()) {
            throw new DoubleBookingException(
                    "Equipment is already booked during this time slot (including 1-hour transit buffer). " +
                            "Overlapping booking ID: " + overlapping.get(0).getId());
        }

        double baseCost = calculateBaseCost(totalHours, hourlyRate, dailyRate);
        double platformFee = Math.round(baseCost * 0.05 * 100.0) / 100.0;
        double totalCost = Math.round((baseCost + platformFee) * 100.0) / 100.0;

        Booking booking = Booking.builder()
                .equipmentId(request.getEquipmentId())
                .farmerId(request.getFarmerId())
                .ownerId(ownerId)
                .startDateTime(request.getStartDateTime())
                .endDateTime(request.getEndDateTime())
                .totalHours(totalHours)
                .baseCost(baseCost)
                .platformFee(platformFee)
                .totalCost(totalCost)
                .status(BookingStatus.PENDING)
                .build();

        Booking saved = bookingRepository.save(booking);

        try {
            equipmentServiceClient.updateEquipmentStatus(request.getEquipmentId(), "BOOKED");
        } catch (Exception e) {
            log.warn("Could not update equipment status: {}", e.getMessage());
        }

        return mapToResponse(saved, (String) equipment.get("name"));
    }

    @Override
    public List<BookingResponse> getBookingsByFarmer(Long farmerId) {
        return bookingRepository.findByFarmerIdOrderByCreatedAtDesc(farmerId)
                .stream()
                .map(this::mapToResponseWithEquipmentName)
                .collect(Collectors.toList());
    }

    @Override
    public List<BookingResponse> getBookingsByOwner(Long ownerId) {
        return bookingRepository.findByOwnerIdOrderByCreatedAtDesc(ownerId)
                .stream()
                .map(this::mapToResponseWithEquipmentName)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public BookingResponse updateBookingStatus(Long id, String status) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with id: " + id));
        booking.setStatus(BookingStatus.valueOf(status.toUpperCase()));
        return mapToResponseWithEquipmentName(bookingRepository.save(booking));
    }

    @Override
    @Transactional
    public BookingResponse cancelBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with id: " + id));

        if (booking.getStatus() != BookingStatus.CONFIRMED && booking.getStatus() != BookingStatus.PENDING) {
            throw new CancellationNotAllowedException(
                    "Only PENDING or CONFIRMED bookings can be cancelled. Current status: " + booking.getStatus());
        }

        LocalDateTime now = LocalDateTime.now();

        if (now.isAfter(booking.getStartDateTime())) {
            throw new CancellationNotAllowedException(
                    "Cannot cancel booking after start time. Booking started at: " + booking.getStartDateTime());
        }

        Duration timeUntilStart = Duration.between(now, booking.getStartDateTime());
        long hoursUntilStart = timeUntilStart.toHours();
        double refundAmount;

        if (hoursUntilStart >= 24) {
            refundAmount = booking.getBaseCost();
        } else if (hoursUntilStart >= 12) {
            refundAmount = Math.round(booking.getTotalCost() * 0.80 * 100.0) / 100.0;
        } else {
            refundAmount = Math.round(booking.getTotalCost() * 0.50 * 100.0) / 100.0;
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setRefundAmount(refundAmount);
        Booking updated = bookingRepository.save(booking);

        try {
            equipmentServiceClient.updateEquipmentStatus(booking.getEquipmentId(), "AVAILABLE");
        } catch (Exception e) {
            log.warn("Could not update equipment status: {}", e.getMessage());
        }

        return mapToResponseWithEquipmentName(updated);
    }

    @Override
    public List<BookingResponse> getBookingsByEquipment(Long equipmentId) {
        return bookingRepository.findByEquipmentIdOrderByCreatedAtDesc(equipmentId)
                .stream()
                .map(this::mapToResponseWithEquipmentName)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public BookingResponse completeBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with id: " + id));

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new InvalidBookingException(
                    "Only CONFIRMED bookings can be completed. Current status: " + booking.getStatus());
        }

        booking.setStatus(BookingStatus.COMPLETED);
        Booking updated = bookingRepository.save(booking);

        try {
            equipmentServiceClient.updateEquipmentStatus(booking.getEquipmentId(), "AVAILABLE");
        } catch (Exception e) {
            log.warn("Could not update equipment status: {}", e.getMessage());
        }

        return mapToResponseWithEquipmentName(updated);
    }

    @Override
    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToResponseWithEquipmentName)
                .collect(Collectors.toList());
    }

    @Override
    public AdminStatsResponse getAdminStats() {
        Long totalUsers = 0L;
        Long totalEquipment = 0L;
        Double totalRevenue = bookingRepository.getTotalRevenue();

        try {
            totalUsers = userServiceClient.getUserCount();
        } catch (Exception e) {
            log.warn("Could not fetch user count: {}", e.getMessage());
        }

        try {
            totalEquipment = equipmentServiceClient.getEquipmentCount();
        } catch (Exception e) {
            log.warn("Could not fetch equipment count: {}", e.getMessage());
        }

        return AdminStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalEquipment(totalEquipment)
                .totalBookings(bookingRepository.count())
                .totalRevenue(totalRevenue)
                .build();
    }

    private double calculateBaseCost(double totalHours, double hourlyRate, Double dailyRate) {
        if (dailyRate == null) {
            dailyRate = hourlyRate * 8;
        }
        if (totalHours <= 8) {
            return Math.round(totalHours * hourlyRate * 100.0) / 100.0;
        }

        long fullDays = (long) (totalHours / 24);
        double remainingHours = totalHours - (fullDays * 24);

        double cost = fullDays * dailyRate;

        if (remainingHours > 8) {
            cost += dailyRate;
        } else {
            cost += remainingHours * hourlyRate;
        }

        return Math.round(cost * 100.0) / 100.0;
    }

    private boolean isHeavyEquipment(String type) {
        return "TRACTOR".equalsIgnoreCase(type) || "HARVESTER".equalsIgnoreCase(type);
    }

    private BookingResponse mapToResponse(Booking booking, String equipmentName) {
        return BookingResponse.builder()
                .id(booking.getId())
                .equipmentId(booking.getEquipmentId())
                .equipmentName(equipmentName)
                .farmerId(booking.getFarmerId())
                .ownerId(booking.getOwnerId())
                .startDateTime(booking.getStartDateTime())
                .endDateTime(booking.getEndDateTime())
                .totalHours(booking.getTotalHours())
                .baseCost(booking.getBaseCost())
                .platformFee(booking.getPlatformFee())
                .totalCost(booking.getTotalCost())
                .status(booking.getStatus().name())
                .refundAmount(booking.getRefundAmount())
                .createdAt(booking.getCreatedAt())
                .build();
    }

    private BookingResponse mapToResponseWithEquipmentName(Booking booking) {
        String equipmentName = "Unknown";
        try {
            Map<String, Object> equipment = equipmentServiceClient.getEquipmentById(booking.getEquipmentId());
            equipmentName = (String) equipment.get("name");
        } catch (Exception e) {
            log.warn("Could not fetch equipment name for id {}: {}", booking.getEquipmentId(), e.getMessage());
        }
        return mapToResponse(booking, equipmentName);
    }
}
