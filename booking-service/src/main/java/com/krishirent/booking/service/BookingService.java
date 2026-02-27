package com.krishirent.booking.service;

import com.krishirent.booking.dto.*;
import java.time.LocalDateTime;
import java.util.List;

public interface BookingService {

    BookingResponse getBookingById(Long id);

    AvailabilityResponse checkAvailability(Long equipmentId, LocalDateTime startDateTime, LocalDateTime endDateTime);

    CostBreakdownResponse calculateCost(Long equipmentId, LocalDateTime startDateTime, LocalDateTime endDateTime);

    BookingResponse createBooking(BookingRequest request);

    List<BookingResponse> getBookingsByFarmer(Long farmerId);

    BookingResponse cancelBooking(Long id);

    List<BookingResponse> getBookingsByEquipment(Long equipmentId);

    BookingResponse completeBooking(Long id);

    List<BookingResponse> getAllBookings();

    AdminStatsResponse getAdminStats();

    List<BookingResponse> getBookingsByOwner(Long ownerId);

    BookingResponse updateBookingStatus(Long id, String status);
}
