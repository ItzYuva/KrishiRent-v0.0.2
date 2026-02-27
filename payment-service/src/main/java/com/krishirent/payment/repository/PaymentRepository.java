package com.krishirent.payment.repository;

import com.krishirent.payment.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByFarmerIdOrderByCreatedAtDesc(Long farmerId);

    List<Payment> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    List<Payment> findAllByOrderByCreatedAtDesc();

    Optional<Payment> findByBookingId(Long bookingId);

    boolean existsByBookingId(Long bookingId);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.status = 'SUCCESS'")
    Double getTotalRevenue();

    @Query("SELECT COALESCE(SUM(p.platformFee), 0) FROM Payment p WHERE p.status = 'SUCCESS'")
    Double getTotalPlatformFee();

    @Query("SELECT COUNT(p) FROM Payment p WHERE p.status = 'SUCCESS'")
    long getSuccessfulPaymentCount();

    @Query("SELECT COALESCE(SUM(p.ownerAmount), 0) FROM Payment p WHERE p.ownerId = :ownerId AND p.status = 'SUCCESS'")
    Double getTotalRevenueByOwner(Long ownerId);

    @Query("SELECT COUNT(p) FROM Payment p WHERE p.ownerId = :ownerId AND p.status = 'SUCCESS'")
    long getSuccessfulPaymentCountByOwner(Long ownerId);
}
