import { Component, OnInit, OnDestroy, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { CartService } from '../../services/cart.service';
import { MockDataService } from '../../services/mock-data.service';
import { Equipment, Booking, BookingRequest, PaymentRequest, DISTRICT_CITIES, CATEGORY_IMAGES } from '../../models/equipment.model';
import { PlatformStatsService } from '../../services/platform-stats.service';
import { NotificationService } from '../../services/notification.service';

const TYPE_GRADIENT: Record<string, string> = {
  TRACTOR: 'linear-gradient(135deg,#FEF3C7,#FDE68A)',
  HARVESTER: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
  PUMP: 'linear-gradient(135deg,#DBEAFE,#BFDBFE)',
  PLOUGH: 'linear-gradient(135deg,#E7E5E4,#D6D3D1)',
  SEEDER: 'linear-gradient(135deg,#D1FAE5,#A7F3D0)',
  SPRAYER: 'linear-gradient(135deg,#EDE9FE,#DDD6FE)',
  THRESHER: 'linear-gradient(135deg,#FCE7F3,#FBCFE8)',
  IRRIGATION: 'linear-gradient(135deg,#CFFAFE,#A5F3FC)',
};

const TYPE_ICONS: Record<string, string> = {
  TRACTOR: '🚜', HARVESTER: '🌾', PUMP: '⛽',
  PLOUGH: '⚙️', SEEDER: '🌱', SPRAYER: '💦',
  THRESHER: '🏭', IRRIGATION: '💧'
};

@Component({
  selector: 'app-equipment-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="detail-page">
      <!-- Loading State -->
      @if (loading()) {
        <div class="loading-state">
          <div class="spinner-large"></div>
          <p>Loading equipment details...</p>
        </div>
      }

      <!-- Not Found State -->
      @if (!loading() && !equipment()) {
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <h2>Equipment Not Found</h2>
          <p>The equipment you're looking for doesn't exist.</p>
          <a routerLink="/" class="btn btn-primary" style="margin-top:20px;">Back to Home</a>
        </div>
      }

      <!-- Main Content -->
      @if (!loading() && equipment()) {
        <div class="detail-header">
          <div class="container-app">
            <div class="breadcrumb">
              <a routerLink="/equipment">← Back to Equipment</a>
            </div>
          </div>
        </div>

        <div class="container-app detail-body">
          <div class="detail-grid">

            <!-- LEFT COLUMN -->
            <div class="detail-left">
              <!-- Equipment Header (above image) -->
              <div class="eq-header">
                <div class="eq-header-badges">
                  <span class="type-pill">{{ equipment()!.type }}</span>
                  <span class="sub-cat-pill">{{ equipment()!.subCategory }}</span>
                  @if (equipment()!.status === 'AVAILABLE') {
                    <span class="status-available-pill">Available</span>
                  } @else {
                    <span class="status-unavailable-pill">{{ equipment()!.status }}</span>
                  }
                </div>
                <h1 class="eq-header-name">{{ equipment()!.name }}</h1>
              </div>

              <!-- Hero Image -->
              <div class="hero-image-box" [style.background]="categoryGradient()">
                <img [src]="getImage(equipment()!)" alt="Equipment Image" class="hero-overlay-img" style="width: 100%; height: 100%; object-fit: cover; position: absolute; inset: 0;" />
              </div>

              <!-- Equipment Details (below image) -->
              <div class="eq-details-bar">
                <div class="eq-details-price-row">
                  <span class="eq-details-price">₹{{ equipment()!.hourlyRate | number }}<span class="eq-details-price-unit">/hr</span></span>
                  <span class="eq-details-sep">•</span>
                  <span class="eq-details-daily">₹{{ (equipment()!.hourlyRate * 8) | number }}<span class="eq-details-price-unit">/day</span></span>
                </div>
                <div class="eq-details-meta-row">
                  <span class="eq-details-location">
                    <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="vertical-align: -2px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    {{ formatLocation(equipment()!) }}
                  </span>
                  @if (equipment()!.ownerName; as ownerName) {
                    <span class="eq-details-sep">•</span>
                    <span class="eq-details-owner">
                      <span class="owner-avatar-sm">{{ ownerName.charAt(0) }}</span>
                      {{ ownerName }}
                    </span>
                  }
                </div>
              </div>

              <!-- Content Cards -->
              <div class="content-card">
                <h2 class="card-heading">About this Equipment</h2>
                <p class="card-text">{{ equipment()!.description || 'No description provided.' }}</p>
              </div>

              <div class="content-card">
                <h2 class="card-heading">Specifications</h2>
                <table class="specs-table">
                  <tbody>
                    <tr><th>Equipment Type</th><td>{{ equipment()!.type }}</td></tr>
                    <tr><th>Hourly Rate</th><td style="font-weight:600;">₹{{ equipment()!.hourlyRate | number }} / hr</td></tr>
                    <tr><th>Location</th><td>{{ formatLocation(equipment()!) }}</td></tr>
                    <tr><th>Status</th><td>
                      <span class="status-badge" [class.status-avail]="equipment()!.status === 'AVAILABLE'">
                        {{ equipment()!.status }}
                      </span>
                    </td></tr>
                  </tbody>
                </table>
              </div>

              <div class="content-card">
                <h2 class="card-heading">🛡️ Cancellation & Refund Policy</h2>
                <p class="policy-intro">We understand plans change. Here's exactly what happens when you cancel:</p>
                <div class="policy-tiers">
                  <div class="policy-tier tier-green">
                    <div class="tier-icon">✅</div>
                    <div class="tier-content">
                      <div class="tier-title">More than 24 hours before start</div>
                      <div class="tier-detail">Full refund — 100% of your money back, no questions asked.</div>
                    </div>
                    <div class="tier-badge green">100%</div>
                  </div>
                  <div class="policy-tier tier-amber">
                    <div class="tier-icon">⚠️</div>
                    <div class="tier-content">
                      <div class="tier-title">12 to 24 hours before start</div>
                      <div class="tier-detail">You get 80% refund. 20% is retained as a late cancellation fee.</div>
                    </div>
                    <div class="tier-badge amber">80%</div>
                  </div>
                  <div class="policy-tier tier-orange">
                    <div class="tier-icon">⏰</div>
                    <div class="tier-content">
                      <div class="tier-title">Less than 12 hours before start</div>
                      <div class="tier-detail">Only 50% refund. The equipment owner has reserved their time for you.</div>
                    </div>
                    <div class="tier-badge orange">50%</div>
                  </div>
                  <div class="policy-tier tier-red">
                    <div class="tier-icon">🚫</div>
                    <div class="tier-content">
                      <div class="tier-title">After the booking has started</div>
                      <div class="tier-detail">No refund available. The equipment has already been dispatched.</div>
                    </div>
                    <div class="tier-badge red">0%</div>
                  </div>
                </div>
                <div class="policy-tip"><strong>💡 Tip:</strong> Cancel early to get a full refund. You can cancel directly from your dashboard.</div>
              </div>
            </div>

            <!-- RIGHT COLUMN -->
            <div class="detail-right">
              @if (isOwnerViewingOther()) {
                <!-- Owner viewing other owner's equipment -->
                <div class="booking-widget">
                  <div class="widget-header" style="background: linear-gradient(135deg, #1e293b, #334155);">
                    <h3>🤝 Owner to Owner</h3>
                  </div>
                  <div class="widget-body">
                    <div class="owner-info-card">
                      <div class="oic-icon">🚜</div>
                      <h4>{{ equipment()!.name }}</h4>
                      <p class="oic-rate">₹{{ equipment()!.hourlyRate | number }}/hr • {{ equipment()!.district }}</p>
                      <p class="oic-desc">Connect with this equipment's owner to discuss pricing, availability, partnerships, and more.</p>
                    </div>
                    <button class="btn btn-primary btn-block widget-btn chat-owner-btn" (click)="goToChat()">
                      💬 Chat with Owner
                    </button>
                    <div class="oic-features">
                      <div class="oic-feat">✅ Ask about maintenance tips</div>
                      <div class="oic-feat">✅ Discuss pricing strategies</div>
                      <div class="oic-feat">✅ Explore partnership opportunities</div>
                    </div>
                  </div>
                </div>
              } @else if (isOwnerViewingOwn()) {
                <!-- Owner viewing their OWN equipment -->
                <div class="booking-widget">
                  <div class="widget-header" style="background: linear-gradient(135deg, #10b981, #059669);">
                    <h3>🚜 Your Listing</h3>
                  </div>
                  <div class="widget-body" style="padding: 32px 24px; text-align: center;">
                    <div style="font-size: 32px; margin-bottom: 12px;">👋</div>
                    <h4 style="font-size: 18px; color: var(--text-primary); margin-bottom: 8px;">This is your equipment!</h4>
                    <p style="font-size: 14px; color: var(--text-secondary); line-height: 1.5;">You cannot book your own equipment. To manage this listing, navigate to your Fleet in the Owner Dashboard.</p>
                  </div>
                </div>
              } @else if (this.auth.hasRole('ADMIN')) {
                <!-- Admin viewing equipment -->
                <div class="booking-widget">
                  <div class="widget-header" style="background: linear-gradient(135deg, #1e293b, #334155);">
                    <h3>🔐 Admin View: Booking History</h3>
                  </div>
                  <div class="widget-body" style="padding: 24px;">
                    <h4 style="font-size: 16px; color: var(--text-primary); margin-bottom: 12px; border-bottom: 1px solid var(--border); padding-bottom: 8px;">Recent Bookings</h4>
                    @if (existingBookings().length > 0) {
                      <div style="display: flex; flex-direction: column; gap: 12px; max-height: 480px; overflow-y: auto;">
                        @for (b of existingBookings(); track b.id) {
                          <div style="background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 12px;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                              <span style="font-size: 13px; font-weight: 700; color: var(--text-primary);">Booking #{{ b.id }}</span>
                              <span class="mini-badge {{ b.status.toLowerCase() }}">{{ b.status }}</span>
                            </div>
                            <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 4px;">
                              <strong>Farmer ID:</strong> {{ b.farmerId || 'N/A' }} 
                            </div>
                            <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 4px;">
                              <strong>Starts:</strong> {{ formatAdminDate(b.startTime || $any(b).startDateTime) | date:'medium' }}
                            </div>
                            <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 4px;">
                              <strong>Ends:</strong> {{ formatAdminDate(b.endTime || $any(b).endDateTime) | date:'medium' }}
                            </div>
                            <div style="font-size: 13px; color: var(--text-secondary);">
                              <strong>Total Cost:</strong> ₹{{ b.totalCost | number:'1.0-0' }}
                            </div>
                          </div>
                        }
                      </div>
                    } @else {
                      <p style="font-size: 14px; color: var(--text-secondary); text-align: center; padding: 20px 0;">No bookings found for this equipment.</p>
                    }
                  </div>
                </div>
              } @else if (equipment()!.status !== 'AVAILABLE') {
                <!-- Equipment not available (maintenance/booked) -->
                <div class="booking-widget">
                  <div class="widget-header" style="background: linear-gradient(135deg, #dc2626, #b91c1c);">
                    <h3>Equipment Unavailable</h3>
                  </div>
                  <div class="widget-body" style="padding: 32px 24px; text-align: center;">
                    <div style="font-size: 48px; margin-bottom: 16px;">🔧</div>
                    <h4 style="font-size: 18px; color: var(--text-primary); margin-bottom: 8px;">Under Maintenance</h4>
                    <p style="font-size: 14px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 20px;">
                      This equipment is currently under maintenance and cannot be booked at this time.
                    </p>
                    @if (equipment()!.maintenanceEndDate) {
                      <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
                        <div style="font-size: 13px; font-weight: 600; color: #92400e; margin-bottom: 4px;">Expected Available From</div>
                        <div style="font-size: 18px; font-weight: 700; color: #78350f;">
                          {{ equipment()!.maintenanceEndDate | date:'medium' }}
                        </div>
                      </div>
                    }
                    <a routerLink="/equipment" class="btn btn-primary" style="display: inline-block; text-decoration: none;">
                      Browse Other Equipment
                    </a>
                  </div>
                </div>
              } @else {
              <div class="booking-widget">
                <div class="widget-header">
                  <h3>Book Equipment</h3>
                </div>
                <div class="widget-body">
                  @if (currentStep() === 1) {
                    <!-- Step 1: Date & Time Selection -->
                    <div class="dt-section">
                      <div class="dt-label">📅 Start</div>
                      <div class="dt-row">
                        <div class="dt-box">
                          <span class="dt-box-label">Date</span>
                          <button class="dt-time-btn" (click)="toggleCalendar('start')">
                            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                            {{ startDate() || 'Select Date' }}
                          </button>
                        </div>
                        <div class="dt-box">
                          <span class="dt-box-label">Time</span>
                          <button class="dt-time-btn" (click)="toggleTimePicker('start')" [disabled]="!startDate()">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                            {{ startHour() !== null ? formatTime(startHour()!, startMinute()) : 'Select' }}
                          </button>
                        </div>
                      </div>

                      @if (activeCalendar() === 'start') {
                        <div class="calendar-panel">
                          @if (existingBookings().length > 0) {
                            <div class="cal-legend">
                              <div class="legend-item"><div class="legend-box green"></div> Available</div>
                              <div class="legend-item"><div class="legend-box orange"></div> Partial</div>
                              <div class="legend-item"><div class="legend-box red"></div> Booked</div>
                            </div>
                          }
                          <div class="cal-header">
                            <button class="cal-nav-btn" (click)="prevMonth()" [disabled]="isPrevMonthDisabled()">&lt;</button>
                            <span>{{ currentMonthName() }}</span>
                            <button class="cal-nav-btn" (click)="nextMonth()">&gt;</button>
                          </div>
                          <div class="cal-day-names">
                            @for (day of weekDays; track day) { <div>{{ day }}</div> }
                          </div>
                          <div class="cal-grid">
                            @for (d of getCalendarDays(currentCalendarMonth(), currentCalendarYear()); track $index) {
                              @if (d === 0) {
                                <div class="cal-cell empty"></div>
                              } @else {
                                <button class="cal-cell {{ getDayStatus(d, currentCalendarMonth(), currentCalendarYear()) }}" 
                                        [class.selected]="startDate() === formatDate(d, currentCalendarMonth(), currentCalendarYear())"
                                        [class.today]="isToday(d, currentCalendarMonth(), currentCalendarYear())"
                                        (click)="selectDateStr(formatDate(d, currentCalendarMonth(), currentCalendarYear()), 'start')"
                                        [disabled]="getDayStatus(d, currentCalendarMonth(), currentCalendarYear()) === 'past' || getDayStatus(d, currentCalendarMonth(), currentCalendarYear()) === 'booked'">
                                  {{ d }}
                                  @if (getDayStatus(d, currentCalendarMonth(), currentCalendarYear()) === 'partial') {
                                    <span class="dot-indicator"></span>
                                  }
                                </button>
                              }
                            }
                          </div>
                        </div>
                      }

                      @if (startDate() && existingBookings().length > 0) {
                        <div class="timeline-wrapper">
                          <div class="timeline-title">
                            <span>Availability Timeline</span>
                            <span>{{ 15 - getBookedHourCount(startDate()) }} / 15 hrs free</span>
                          </div>
                          <div class="timeline-bar">
                            @for (h of availableHours; track h) {
                              <div class="tl-slot" [class.booked]="isHourBookedOnDate(startDate(), h)" [class.avail]="!isHourBookedOnDate(startDate(), h)" title="{{ formatHourLabel(h) }}"></div>
                            }
                          </div>
                        </div>
                      }

                      @if (activeTimePicker() === 'start') {
                        <div class="time-picker-panel">
                          <div class="tp-header">
                            <span>⏰ Select Start Time</span>
                            <button class="tp-close" (click)="activeTimePicker.set(null)">✕</button>
                          </div>
                          <div class="tp-section-label">Hour (6 AM - 8 PM)</div>
                          <div class="tp-hour-grid">
                            @for (h of availableHours; track h) {
                              <button class="tp-hour" [class.active]="startHour() === h" [class.booked]="isHourBookedOnDate(startDate(), h)" (click)="selectStartHour(h)" [disabled]="isTimeDisabled('start', 'hour', h) || isHourBookedOnDate(startDate(), h)">
                                {{ formatHourLabel(h) }}
                                @if (isHourBookedOnDate(startDate(), h)) { <span class="book-tag">Booked</span> }
                              </button>
                            }
                          </div>
                          <div class="tp-section-label">Minutes</div>
                          <div class="tp-minute-grid">
                            @for (m of availableMinutes; track m) {
                              <button class="tp-minute" [class.active]="startMinute() === m" (click)="selectStartMinute(m)" [disabled]="isTimeDisabled('start', 'minute', m) || (startHour() !== null && isHourBookedOnDate(startDate(), startHour()!))">
                                :{{ m.toString().padStart(2, '0') }}
                              </button>
                            }
                          </div>
                        </div>
                      }
                    </div>

                    <div class="dt-section">
                      <div class="dt-label">📅 End</div>
                      <div class="dt-row">
                        <div class="dt-box">
                          <span class="dt-box-label">Date</span>
                          <button class="dt-time-btn" (click)="toggleCalendar('end')">
                            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                            {{ endDate() || 'Select Date' }}
                          </button>
                        </div>
                        <div class="dt-box">
                          <span class="dt-box-label">Time</span>
                          <button class="dt-time-btn" (click)="toggleTimePicker('end')" [disabled]="!endDate()">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                            {{ endHour() !== null ? formatTime(endHour()!, endMinute()) : 'Select' }}
                          </button>
                        </div>
                      </div>

                      @if (activeCalendar() === 'end') {
                        <div class="calendar-panel">
                          @if (existingBookings().length > 0) {
                            <div class="cal-legend">
                              <div class="legend-item"><div class="legend-box green"></div> Available</div>
                              <div class="legend-item"><div class="legend-box orange"></div> Partial</div>
                              <div class="legend-item"><div class="legend-box red"></div> Booked</div>
                            </div>
                          }
                          <div class="cal-header">
                            <button class="cal-nav-btn" (click)="prevMonth()" [disabled]="isPrevMonthDisabled()">&lt;</button>
                            <span>{{ currentMonthName() }}</span>
                            <button class="cal-nav-btn" (click)="nextMonth()">&gt;</button>
                          </div>
                          <div class="cal-day-names">
                            @for (day of weekDays; track day) { <div>{{ day }}</div> }
                          </div>
                          <div class="cal-grid">
                            @for (d of getCalendarDays(currentCalendarMonth(), currentCalendarYear()); track $index) {
                              @if (d === 0) {
                                <div class="cal-cell empty"></div>
                              } @else {
                                <button class="cal-cell {{ getDayStatus(d, currentCalendarMonth(), currentCalendarYear()) }}" 
                                        [class.selected]="endDate() === formatDate(d, currentCalendarMonth(), currentCalendarYear())"
                                        [class.today]="isToday(d, currentCalendarMonth(), currentCalendarYear())"
                                        (click)="selectDateStr(formatDate(d, currentCalendarMonth(), currentCalendarYear()), 'end')"
                                        [disabled]="getDayStatus(d, currentCalendarMonth(), currentCalendarYear()) === 'past' || getDayStatus(d, currentCalendarMonth(), currentCalendarYear()) === 'booked'">
                                  {{ d }}
                                  @if (getDayStatus(d, currentCalendarMonth(), currentCalendarYear()) === 'partial') {
                                    <span class="dot-indicator"></span>
                                  }
                                </button>
                              }
                            }
                          </div>
                        </div>
                      }

                      @if (endDate() && existingBookings().length > 0) {
                        <div class="timeline-wrapper">
                          <div class="timeline-title">
                            <span>Availability Timeline</span>
                            <span>{{ 15 - getBookedHourCount(endDate()) }} / 15 hrs free</span>
                          </div>
                          <div class="timeline-bar">
                            @for (h of availableHours; track h) {
                              <div class="tl-slot" [class.booked]="isHourBookedOnDate(endDate(), h)" [class.avail]="!isHourBookedOnDate(endDate(), h)" title="{{ formatHourLabel(h) }}"></div>
                            }
                          </div>
                        </div>
                      }

                      @if (activeTimePicker() === 'end') {
                        <div class="time-picker-panel">
                          <div class="tp-header">
                            <span>⏰ Select End Time</span>
                            <button class="tp-close" (click)="activeTimePicker.set(null)">✕</button>
                          </div>
                          <div class="tp-section-label">Hour (6 AM - 8 PM)</div>
                          <div class="tp-hour-grid">
                            @for (h of availableHours; track h) {
                              <button class="tp-hour" [class.active]="endHour() === h" [class.booked]="isHourBookedOnDate(endDate(), h)" (click)="selectEndHour(h)" [disabled]="isTimeDisabled('end', 'hour', h) || isHourBookedOnDate(endDate(), h)">
                                {{ formatHourLabel(h) }}
                                @if (isHourBookedOnDate(endDate(), h)) { <span class="book-tag">Booked</span> }
                              </button>
                            }
                          </div>
                          <div class="tp-section-label">Minutes</div>
                          <div class="tp-minute-grid">
                            @for (m of availableMinutes; track m) {
                              <button class="tp-minute" [class.active]="endMinute() === m" (click)="selectEndMinute(m)" [disabled]="isTimeDisabled('end', 'minute', m) || (endHour() !== null && isHourBookedOnDate(endDate(), endHour()!))">
                                :{{ m.toString().padStart(2, '0') }}
                              </button>
                            }
                          </div>
                        </div>
                      }
                    </div>

                    @if ((startDateTime() || endDateTime()) && relevantUnavailableBookings().length > 0) {
                      <div class="unavail-list-box" style="margin-top: 16px;">
                        <div class="unavail-header">🗓️ Unavailable Times for Selected Dates</div>
                        @for (b of relevantUnavailableBookings(); track b.id) {
                          <div class="unavail-item">
                            <div class="unavail-time">
                              {{ b.startTime | date:'short' }} ➔ {{ b.endTime | date:'short' }}
                            </div>
                            <span class="mini-badge" [class]="b.status.toLowerCase()">{{ b.status }}</span>
                          </div>
                        }
                      </div>
                    }

                    @if (validationError()) {
                      <div class="error-msg">{{ validationError() }}</div>
                    }

                    @if (durationHours() > 0 && !validationError()) {
                      <div class="price-box">
                        <div class="price-row"><span>Duration</span><span>{{ durationHours() }} hrs</span></div>
                        <div class="price-row"><span>Base Cost</span><span>₹{{ baseCost() | number:'1.0-0' }}</span></div>
                        <div class="price-row"><span>Platform Fee (7%)</span><span>₹{{ platformFee() | number:'1.0-0' }}</span></div>
                        <div class="price-row"><span>GST (18%)</span><span>₹{{ gstAmount() | number:'1.0-0' }}</span></div>
                        <div class="price-row total"><span>Total Cost</span><span>₹{{ totalCost() | number:'1.0-0' }}</span></div>
                      </div>
                    }

                    <button class="btn btn-primary btn-block widget-btn"
                            (click)="proceedToReview()" [disabled]="!canProceed()">
                      Continue to Review →
                    </button>
                  }

                  @if (currentStep() === 2) {
                    <!-- Step 2: Review -->
                    <div class="booking-review-box">
                      <h4>Review Booking</h4>
                      <p><strong>Starts:</strong> {{ formatDateTime(startDateTime()) }}</p>
                      <p><strong>Ends:</strong> {{ formatDateTime(endDateTime()) }}</p>
                      <p><strong>Duration:</strong> {{ durationHours() }} hrs</p>
                      <p><strong>Base Cost:</strong> ₹{{ baseCost() | number:'1.0-0' }}</p>
                      <p><strong>Platform Fee:</strong> ₹{{ platformFee() | number:'1.0-0' }}</p>
                      <p><strong>GST (18%):</strong> ₹{{ gstAmount() | number:'1.0-0' }}</p>
                      <div class="total-bar">Total: ₹{{ totalCost() | number:'1.0-0' }}</div>
                    </div>
                    <div class="action-buttons">
                      <button class="btn btn-outline" (click)="currentStep.set(1)">Back</button>
                      <button class="btn btn-primary" style="flex:2" (click)="proceedToPayment()" [disabled]="bookingInProgress()">
                        @if (bookingInProgress()) { <span class="spinner-small"></span> }
                        Proceed to Pay
                      </button>
                    </div>
                  }

                  @if (currentStep() === 3) {
                    <!-- Step 3: Payment -->
                    <div class="payment-step">
                      @if (simulatingBankRedirect()) {
                        <div style="text-align: center; padding: 60px 20px;">
                          <div class="spinner-small" style="width: 48px; height: 48px; border-width: 4px; border-color: var(--primary) transparent var(--primary) transparent; margin-bottom: 24px;"></div>
                          <h3 style="color: var(--text-primary); margin-bottom: 12px;">Redirecting to {{ getBankName() }}...</h3>
                          <p style="color: var(--text-secondary); font-size: 15px;">Please do not refresh or close this page while we connect to your bank's secure login.</p>
                        </div>
                      } @else {
                      <div class="pay-header">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
                        <h4>Payment</h4>
                      </div>

                      <div class="pay-summary">
                        <div class="pay-summary-row"><span>{{ equipment()!.name }}</span><span>₹{{ baseCost() | number:'1.0-0' }}</span></div>
                        <div class="pay-summary-row sub"><span>Platform Fee</span><span>₹{{ platformFee() | number:'1.0-0' }}</span></div>
                        <div class="pay-summary-row sub"><span>GST (18%)</span><span>₹{{ gstAmount() | number:'1.0-0' }}</span></div>
                        <div class="pay-summary-row pay-total"><span>Total</span><span>₹{{ totalCost() | number:'1.0-0' }}</span></div>
                      </div>

                      <div class="pay-methods-label">Select Payment Method</div>
                      <div class="pay-methods">
                        @for (method of paymentMethods; track method.id) {
                          <button class="pay-method" [class.active]="selectedPaymentMethod() === method.id" (click)="onPaymentMethodSelect(method.id)">
                            <span class="pay-method-icon">{{ method.icon }}</span>
                            <div class="pay-method-info">
                              <span class="pay-method-name">{{ method.name }}</span>
                              <span class="pay-method-desc">{{ method.desc }}</span>
                            </div>
                            <div class="pay-radio" [class.checked]="selectedPaymentMethod() === method.id"></div>
                          </button>
                        }
                      </div>

                      <!-- UPI Payment Form -->
                      @if (selectedPaymentMethod() === 'UPI') {
                        <div class="pf-section">
                          <div class="pf-qr-box">
                            @if (showUpiQr()) {
                              <div class="pf-qr-placeholder">
                                <svg width="140" height="140" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">
                                  <rect width="140" height="140" fill="#fff" rx="8"/>
                                  <!-- Corner markers -->
                                  <rect x="8" y="8" width="32" height="32" fill="none" stroke="#1a1a2e" stroke-width="4" rx="2"/>
                                  <rect x="14" y="14" width="20" height="20" fill="#1a1a2e" rx="2"/>
                                  <rect x="100" y="8" width="32" height="32" fill="none" stroke="#1a1a2e" stroke-width="4" rx="2"/>
                                  <rect x="106" y="14" width="20" height="20" fill="#1a1a2e" rx="2"/>
                                  <rect x="8" y="100" width="32" height="32" fill="none" stroke="#1a1a2e" stroke-width="4" rx="2"/>
                                  <rect x="14" y="106" width="20" height="20" fill="#1a1a2e" rx="2"/>
                                  <!-- Data pattern -->
                                  <rect x="48" y="12" width="6" height="6" fill="#1a1a2e"/> <rect x="60" y="12" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="48" y="24" width="6" height="6" fill="#1a1a2e"/> <rect x="72" y="18" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="54" y="48" width="6" height="6" fill="#1a1a2e"/> <rect x="66" y="48" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="78" y="48" width="6" height="6" fill="#1a1a2e"/> <rect x="48" y="56" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="60" y="60" width="6" height="6" fill="#1a1a2e"/> <rect x="72" y="56" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="12" y="48" width="6" height="6" fill="#1a1a2e"/> <rect x="24" y="56" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="108" y="48" width="6" height="6" fill="#1a1a2e"/> <rect x="120" y="56" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="48" y="80" width="6" height="6" fill="#1a1a2e"/> <rect x="60" y="88" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="72" y="80" width="6" height="6" fill="#1a1a2e"/> <rect x="84" y="88" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="96" y="80" width="6" height="6" fill="#1a1a2e"/> <rect x="108" y="88" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="108" y="108" width="6" height="6" fill="#1a1a2e"/> <rect x="120" y="120" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="48" y="108" width="6" height="6" fill="#1a1a2e"/> <rect x="60" y="120" width="6" height="6" fill="#1a1a2e"/>
                                  <rect x="72" y="108" width="6" height="6" fill="#1a1a2e"/> <rect x="84" y="120" width="6" height="6" fill="#1a1a2e"/>
                                  <text x="70" y="78" text-anchor="middle" font-size="9" font-weight="700" fill="#E5A100">KrishiRent</text>
                                </svg>
                              </div>
                              <div class="pf-qr-info">
                                <p class="pf-qr-label">Scan to pay ₹{{ confirmedBookingTotalCost() || totalCost() | number:'1.0-0' }}</p>
                                <div class="pf-timer" [class.warning]="upiTimeLeft() < 60">
                                  ⏱ {{ formatCountdown(upiTimeLeft()) }}
                                </div>
                                @if (upiTimeLeft() <= 0) {
                                  <p class="pf-expired">QR expired. <button class="pf-link" (click)="startUpiTimer()">Generate new</button></p>
                                }
                              </div>
                            } @else {
                              <div style="flex:1; text-align: center; padding: 30px;">
                                <p style="font-size: 14px; color: var(--text-secondary); margin-bottom: 12px;">Click to generate a unique UPI QR code for this transaction. QR will be valid for 5 minutes.</p>
                                <button class="btn btn-outline" (click)="showQrAndStartTimer()">Show QR</button>
                              </div>
                            }
                          </div>
                          <div class="pf-divider"><span>OR pay via UPI ID</span></div>
                          <div class="pf-field">
                            <label>UPI ID</label>
                            <input type="text" placeholder="yourname@upi" [value]="upiId()" (input)="onUpiIdInput($event)" />
                            @if (upiIdError()) { <span class="pf-error">{{ upiIdError() }}</span> }
                          </div>
                        </div>
                      }

                      <!-- Card Payment Form -->
                      @if (selectedPaymentMethod() === 'CARD') {
                        <div class="pf-section">
                          <div class="pf-field">
                            <label>Card Number</label>
                            <input type="text" placeholder="1234 5678 9012 3456" [value]="cardNumber()" (input)="onCardNumberInput($event)" maxlength="19" />
                            @if (cardNumberError()) { <span class="pf-error">{{ cardNumberError() }}</span> }
                          </div>
                          <div class="pf-row">
                            <div class="pf-field">
                              <label>Expiry</label>
                              <input type="text" placeholder="MM/YY" [value]="cardExpiry()" (input)="onCardExpiryInput($event)" maxlength="5" />
                              @if (cardExpiryError()) { <span class="pf-error">{{ cardExpiryError() }}</span> }
                            </div>
                            <div class="pf-field">
                              <label>CVV</label>
                              <input type="password" placeholder="•••" [value]="cardCvv()" (input)="onCardCvvInput($event)" maxlength="4" />
                              @if (cardCvvError()) { <span class="pf-error">{{ cardCvvError() }}</span> }
                            </div>
                          </div>
                          <div class="pf-field">
                            <label>Cardholder Name</label>
                            <input type="text" placeholder="Name on card" [value]="cardName()" (input)="cardName.set(getValue($event))" />
                            @if (cardName() && cardName().length < 3) { <span class="pf-error">Enter full name</span> }
                          </div>
                          <div class="pf-cards-strip">
                            <span>Accepted:</span>
                            <span class="pf-card-brand">VISA</span>
                            <span class="pf-card-brand">MasterCard</span>
                            <span class="pf-card-brand">RuPay</span>
                          </div>
                        </div>
                      }

                      <!-- Net Banking Form -->
                      @if (selectedPaymentMethod() === 'NET_BANKING') {
                        <div class="pf-section">
                          <div class="pf-banks-label">Select Your Bank</div>
                          <div class="pf-banks-grid">
                            @for (bank of banks; track bank.id) {
                              <button class="pf-bank" [class.active]="selectedBank() === bank.id" (click)="selectBank(bank.id)">
                                <span class="pf-bank-icon">{{ bank.icon }}</span>
                                <span class="pf-bank-name">{{ bank.name }}</span>
                              </button>
                            }
                          </div>
                          @if (selectedBank()) {
                            <div class="pf-field" style="margin-top: 16px;">
                              <label>{{ getNbFieldLabel() }} <span style="color:var(--danger)">*</span></label>
                              <input type="text" [placeholder]="'Enter ' + getNbFieldLabel()" [value]="nbDetail()" (input)="onNbDetailInput($event)" />
                              <p style="font-size: 12px; color: var(--text-muted); margin-top: 6px;">You will be redirected to {{ getBankName() }}'s secure login page after clicking Pay.</p>
                            </div>
                          }
                          @if (nbError()) { <span class="pf-error" style="margin-top:8px;display:block">{{ nbError() }}</span> }
                        </div>
                      }

                      <!-- COD Form -->
                      @if (selectedPaymentMethod() === 'CASH') {
                        <div class="pf-section">
                          <div class="pf-cod-note">📦 Equipment will be delivered to your address. Pay the operator on arrival.</div>
                          <div class="pf-row">
                            <div class="pf-field">
                              <label>First Name</label>
                              <input type="text" placeholder="First Name" [value]="codFirstName()" (input)="codFirstName.set(getValue($event))" />
                              @if (codFirstName() && codFirstName().trim().length < 2) { <span class="pf-error">Too short</span> }
                            </div>
                            <div class="pf-field">
                              <label>Last Name</label>
                              <input type="text" placeholder="Last Name" [value]="codLastName()" (input)="codLastName.set(getValue($event))" />
                              @if (codLastName() && codLastName().trim().length < 2) { <span class="pf-error">Too short</span> }
                              @if (codFirstName() && codLastName() && codFirstName().trim().toLowerCase() === codLastName().trim().toLowerCase()) { <span class="pf-error">First & Last name cannot be same</span> }
                            </div>
                          </div>
                          <div class="pf-field">
                            <label>Phone Number</label>
                            <input type="tel" placeholder="10-digit number" [value]="codPhone()" (input)="onCodPhoneInput($event)" maxlength="10" />
                            @if (codPhoneError()) { <span class="pf-error">{{ codPhoneError() }}</span> }
                          </div>
                          <div class="pf-field">
                            <label>Address Line 1</label>
                            <textarea placeholder="Building name, street name, district, PIN" rows="2" [value]="codAddress1()" (input)="codAddress1.set(getValue($event))"></textarea>
                            @if (codAddress1() && codAddress1().trim().length < 10) { <span class="pf-error">Address too short (min 10 chars)</span> }
                          </div>
                          <div class="pf-field">
                            <label>Address Line 2 (Optional)</label>
                            <textarea placeholder="State (or full address)" rows="1" [value]="codAddress2()" (input)="codAddress2.set(getValue($event))"></textarea>
                          </div>
                          <div class="pf-row">
                            <div class="pf-field">
                              <label>Pincode</label>
                              <input type="number" placeholder="6 digits" [value]="codPincode()" (input)="onCodPincodeInput($event)" maxlength="6" />
                              @if (codPincodeError()) { <span class="pf-error">{{ codPincodeError() }}</span> }
                            </div>
                            <div class="pf-field">
                              <label>District</label>
                              <input type="text" placeholder="District" [value]="codDistrict()" (input)="codDistrict.set(getValue($event))" />
                              @if (codDistrict() && codDistrict().trim().length < 2) { <span class="pf-error">Enter district</span> }
                            </div>
                          </div>
                        </div>
                      }

                      @if (paymentFormError()) {
                        <div class="error-msg" style="margin-top:12px">{{ paymentFormError() }}</div>
                      }

                      <div class="action-buttons" style="margin-top: 20px;">
                        <button class="btn btn-outline" (click)="currentStep.set(2)" [disabled]="paymentProcessing()">Back</button>
                        <button class="btn btn-primary" style="flex:2" (click)="processPayment()" [disabled]="paymentProcessing() || !isPaymentFormValid()">
                          @if (paymentProcessing()) { <span class="spinner-small"></span> Processing... } @else {
                            @if (selectedPaymentMethod() === 'CASH') { Confirm COD ₹{{ confirmedBookingTotalCost() || totalCost() | number:'1.0-0' }} } @else { Pay ₹{{ confirmedBookingTotalCost() || totalCost() | number:'1.0-0' }} }
                          }
                        </button>
                      </div>
                      }
                    </div>
                  }

                  @if (currentStep() === 4) {
                    <!-- Step 4: Success -->
                    <div class="success-box">
                      <div class="success-icon">✅</div>
                      <h4>Booking Requested!</h4>
                      <p>Booking ID: #{{ confirmedBookingId() }}</p>
                      <p class="pay-method-tag">💳 Paid via {{ getPaymentMethodName(selectedPaymentMethod()) }}</p>
                      <p style="font-size: 13px; color: var(--text-secondary); margin-top: 12px; line-height: 1.6;">
                        The equipment owner has been notified. Your booking will be
                        <strong>confirmed</strong> or <strong>declined</strong> by the owner shortly.
                        You'll receive a notification once they respond.
                      </p>
                      <a routerLink="/farmer" class="btn btn-outline" style="margin-top: 16px;">Go to Dashboard</a>
                    </div>
                  }
                </div>
              </div>

              @if (isFarmerViewing()) {
                <div class="owner-info-card" style="margin-top: 24px; text-align: left; padding: 24px;">
                  <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 16px;">
                    <div style="width: 48px; height: 48px; border-radius: 50%; background: var(--primary-light); color: var(--primary-dark); display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 700;">
                      {{ equipment()!.ownerName ? equipment()!.ownerName!.charAt(0).toUpperCase() : 'O' }}
                    </div>
                    <div>
                      <h4 style="margin: 0; font-size: 16px; color: var(--text-primary);">{{ equipment()!.ownerName || 'Equipment Owner' }}</h4>
                      <p style="margin: 4px 0 0 0; font-size: 13px; color: var(--text-muted);">Verified Owner • {{ equipment()!.district }}</p>
                    </div>
                  </div>
                  <p class="oic-desc" style="margin-bottom: 20px; text-align: left;">Have questions about the equipment? Chat with the owner directly before booking.</p>
                  <button class="btn btn-outline btn-block chat-owner-btn" (click)="goToChat()">
                    💬 Chat with Owner
                  </button>
                </div>
              }
              }
            </div>

          </div>

          <!-- Reviews Section (Full Width Below Grid) -->
          <div class="reviews-section">
            <div class="content-card">
              <div class="reviews-header">
                <h2 class="card-heading" style="border:none; padding-bottom:0; margin-bottom:0;">⭐ Farmer Reviews</h2>
                <div class="avg-rating">
                  <span class="avg-score">{{ avgRating() }}</span>
                  <div class="avg-stars">{{ getStars(avgRating()) }}</div>
                  <span class="review-count">{{ reviews().length }} reviews</span>
                </div>
              </div>

              <!-- Write a Review Section (Notification Triggered) -->
              @if (reviewMode()) {
                <div class="write-review-section">
                  <h3>Rate your renting experience</h3>
                  <div class="review-stars-select">
                    @for (star of [1,2,3,4,5]; track star) {
                      <button class="star-btn" [class.selected]="newReviewRating() >= star" (click)="newReviewRating.set(star)">★</button>
                    }
                  </div>
                  <textarea class="form-input review-textarea" [(ngModel)]="newReviewComment" placeholder="Write your feedback..." rows="3"></textarea>
                  <button class="btn btn-primary" (click)="submitReview()">Submit Review</button>
                </div>
              }

              <!-- Rating Breakdown -->
              <div class="rating-breakdown">
                @for (i of [5,4,3,2,1]; track i) {
                  <div class="rating-bar-row">
                    <span class="bar-label">{{ i }}★</span>
                    <div class="bar-track">
                      <div class="bar-fill" [style.width.%]="getRatingPercent(i)"></div>
                    </div>
                    <span class="bar-count">{{ getRatingCount(i) }}</span>
                  </div>
                }
              </div>

              <!-- Individual Reviews (Paginated) -->
              <div class="reviews-list">
                @for (review of paginatedReviews(); track review.id) {
                  <div class="review-card">
                    <div class="review-top">
                      <div class="reviewer-avatar">{{ review.name.charAt(0) }}</div>
                      <div class="reviewer-info">
                        <span class="reviewer-name">{{ review.name }}</span>
                        <span class="reviewer-meta">{{ review.district }} • {{ review.date }}</span>
                      </div>
                      <div class="review-stars">{{ getStars(review.rating) }}</div>
                    </div>
                    <p class="review-text">{{ review.comment }}</p>
                  </div>
                }
                @if (reviews().length === 0) {
                  <div class="no-reviews">
                    <span>📝</span>
                    <p>No reviews yet. Be the first farmer to book and review this equipment!</p>
                  </div>
                }
              </div>

              <!-- Pagination -->
              @if (totalReviewPages() > 1) {
                <div class="review-pagination">
                  <span class="review-page-info">
                    Showing {{ (reviewPage() - 1) * 5 + 1 }}–{{ reviewPage() * 5 > reviews().length ? reviews().length : reviewPage() * 5 }} of {{ reviews().length }} reviews
                  </span>
                  <div class="review-page-controls">
                    <button class="rev-pg-btn" [disabled]="reviewPage() <= 1" (click)="reviewPage.set(reviewPage() - 1)">
                      ← Prev
                    </button>
                    @for (p of reviewPageNumbers(); track p) {
                      <button class="rev-pg-num" [class.active]="p === reviewPage()" (click)="reviewPage.set(p)">{{ p }}</button>
                    }
                    <button class="rev-pg-btn" [disabled]="reviewPage() >= totalReviewPages()" (click)="reviewPage.set(reviewPage() + 1)">
                      Next →
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>

        </div>
      }
    </div>
  `,
  styles: [`
    .detail-page { min-height: 100vh; background: var(--bg-secondary); padding-bottom: 60px; }
    .loading-state, .empty-state { text-align: center; padding: 100px 20px; color: var(--text-muted); }
    .spinner-large { width: 40px; height: 40px; border: 4px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 20px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .empty-icon { font-size: 64px; margin-bottom: 20px; }

    .detail-header { background: var(--bg-primary); padding: 20px 0; border-bottom: 1px solid var(--border); margin-bottom: 24px; }
    .breadcrumb a { color: var(--text-muted); font-size: 14px; text-decoration: none; font-weight: 500; }
    .breadcrumb a:hover { color: var(--primary-dark); }

    .detail-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 32px; align-items: start; }

    /* Left */
    /* --- Equipment Header (above image) --- */
    .eq-header {
      margin-bottom: 20px;
    }
    .eq-header-badges {
      display: flex; align-items: center; gap: 8px; margin-bottom: 10px; flex-wrap: wrap;
    }
    .type-pill {
      background: var(--primary); color: #fff; padding: 5px 14px; border-radius: 20px;
      font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .sub-cat-pill {
      background: var(--bg-secondary); color: var(--text-secondary); padding: 5px 12px;
      border-radius: 20px; font-size: 11px; font-weight: 600; border: 1px solid var(--border);
    }
    .status-available-pill {
      background: #d1fae5; color: #065f46; padding: 5px 14px; border-radius: 20px;
      font-size: 11px; font-weight: 700;
    }
    .status-unavailable-pill {
      background: #fee2e2; color: #991b1b; padding: 5px 14px; border-radius: 20px;
      font-size: 11px; font-weight: 700;
    }
    .eq-header-name {
      font-size: 30px; font-weight: 800; color: var(--text-primary);
      margin: 0; line-height: 1.25;
    }

    /* --- Hero Image --- */
    .hero-image-box {
      width: 100%; height: 400px; border-radius: var(--radius-xl);
      position: relative; display: flex; align-items: center; justify-content: center;
      overflow: hidden; box-shadow: var(--shadow-sm);
    }

    /* --- Equipment Details (below image) --- */
    .eq-details-bar {
      padding: 20px 0 28px;
    }
    .eq-details-price-row {
      display: flex; align-items: baseline; gap: 8px; margin-bottom: 8px;
    }
    .eq-details-price {
      font-size: 26px; font-weight: 800; color: var(--primary);
    }
    .eq-details-price-unit {
      font-size: 14px; font-weight: 500; color: var(--text-muted);
    }
    .eq-details-daily {
      font-size: 16px; font-weight: 600; color: var(--text-secondary);
    }
    .eq-details-sep {
      color: var(--border-strong); font-size: 12px;
    }
    .eq-details-meta-row {
      display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
      font-size: 14px; color: var(--text-secondary);
    }
    .eq-details-location {
      display: inline-flex; align-items: center; gap: 4px;
    }
    .eq-details-owner {
      display: inline-flex; align-items: center; gap: 6px; font-weight: 500;
    }
    .owner-avatar-sm {
      width: 22px; height: 22px; border-radius: 50%; background: var(--primary);
      color: #fff; display: inline-flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 700;
    }

    .content-card { background: var(--bg-primary); border-radius: var(--radius-lg); padding: 32px; border: 1px solid var(--border); margin-bottom: 24px; box-shadow: var(--shadow-sm); }
    .card-heading { font-size: 18px; font-weight: 700; margin-bottom: 16px; color: var(--text-primary); border-bottom: 2px solid var(--border); padding-bottom: 12px; }
    .card-text { font-size: 15px; color: var(--text-secondary); line-height: 1.7; }

    .specs-table { width: 100%; border-collapse: collapse; }
    .specs-table th, .specs-table td { padding: 14px 16px; border-bottom: 1px solid var(--border); text-align: left; font-size: 14px; }
    .specs-table th { background: var(--bg-secondary); color: var(--text-muted); font-weight: 600; width: 40%; }
    .specs-table tr:last-child th, .specs-table tr:last-child td { border-bottom: none; }
    .status-badge { padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 700; background: var(--bg-secondary); color: var(--text-muted); }
    .status-avail { background: #dcfce7; color: #166534; }

    .policy-intro { font-size: 14px; color: var(--text-secondary); margin-bottom: 20px; line-height: 1.6; }
    .policy-tiers { display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; }
    .policy-tier {
      display: flex; align-items: center; gap: 16px; padding: 16px 20px;
      border-radius: var(--radius-md); border: 1px solid var(--border); transition: all 0.2s;
    }
    .policy-tier:hover { transform: translateX(4px); }
    .tier-green { background: #f0fdf4; border-color: #bbf7d0; }
    .tier-amber { background: #fffbeb; border-color: #fde68a; }
    .tier-orange { background: #fff7ed; border-color: #fed7aa; }
    .tier-red { background: #fef2f2; border-color: #fecaca; }
    .tier-icon { font-size: 24px; flex-shrink: 0; }
    .tier-content { flex: 1; }
    .tier-title { font-size: 14px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
    .tier-detail { font-size: 13px; color: var(--text-secondary); line-height: 1.4; }
    .tier-badge { padding: 4px 12px; border-radius: 20px; font-size: 13px; font-weight: 800; flex-shrink: 0; }
    .tier-badge.green { background: #dcfce7; color: #166534; }
    .tier-badge.amber { background: #fef3c7; color: #92400e; }
    .tier-badge.orange { background: #ffedd5; color: #9a3412; }
    .tier-badge.red { background: #fee2f2; color: #991b1b; }
    .policy-tip { font-size: 13px; color: var(--text-secondary); background: var(--bg-secondary); padding: 14px 16px; border-radius: var(--radius-sm); border: 1px solid var(--border); line-height: 1.5; }

    /* Right Widget */
    .detail-right { position: sticky; top: calc(var(--navbar-height) + 24px); /* Widget */ }
    .booking-widget { background: #fff; border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-xl); border: 1px solid var(--border); }
    .widget-header { background: var(--secondary); color: #fff; padding: 20px 24px; }
    .widget-header h3 { font-size: 18px; font-weight: 700; margin: 0; color: #fff; line-height: 1.2; position: relative; z-index: 1; }
    .widget-body { padding: 24px; }

    .form-group { margin-bottom: 16px; }
    .form-label { display: block; font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px; }
    .form-input { width: 100%; padding: 12px 14px; border: 1.5px solid var(--border); border-radius: var(--radius-sm); font-size: 14px; outline: none; box-sizing: border-box; }
    .form-input:focus { border-color: var(--primary); }
    .error-msg { background: #fef2f2; color: #b91c1c; padding: 12px; border-radius: var(--radius-sm); font-size: 13px; font-weight: 500; margin-bottom: 16px; }

    /* Custom Date & Time Picker */
    .dt-section { margin-bottom: 18px; }
    .dt-label { font-size: 13px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px; }
    .dt-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .dt-box {
      border: 1.5px solid var(--border); border-radius: var(--radius-md);
      padding: 10px 12px; background: var(--bg-secondary); position: relative;
      transition: border-color 0.2s;
    }
    .dt-box:focus-within { border-color: var(--primary); background: #fff; }
    .dt-box-label { display: block; font-size: 11px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
    .dt-input {
      width: 100%; border: none; background: transparent; font-size: 14px; font-weight: 600;
      color: var(--text-primary); outline: none; padding: 0; font-family: 'Inter', sans-serif;
    }
    .dt-time-btn {
      display: flex; align-items: center; gap: 8px; background: transparent; border: none;
      font-size: 14px; font-weight: 600; color: var(--primary-dark); cursor: pointer;
      padding: 2px 0; font-family: 'Inter', sans-serif; width: 100%; transition: color 0.2s;
    }
    .dt-time-btn:hover { color: var(--primary); }
    .dt-time-btn svg { color: var(--primary); flex-shrink: 0; }

    .time-picker-panel {
      background: #fff; border: 1.5px solid var(--primary); border-radius: var(--radius-lg);
      padding: 16px; margin-top: 10px; box-shadow: var(--shadow-lg);
      animation: slideDownFade 0.2s ease-out;
    }
    @keyframes slideDownFade { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
    .tp-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .tp-header span { font-size: 14px; font-weight: 700; color: var(--text-primary); }
    .tp-close { background: none; border: none; font-size: 16px; cursor: pointer; color: var(--text-muted); padding: 4px; border-radius: 4px; }
    .tp-close:hover { background: var(--bg-secondary); color: var(--text-primary); }
    .tp-section-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
    .tp-hour-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin-bottom: 16px; }
    .tp-hour {
      padding: 8px 4px; border: 1.5px solid var(--border); border-radius: var(--radius-sm);
      background: var(--bg-secondary); font-size: 12px; font-weight: 600; color: var(--text-secondary);
      cursor: pointer; text-align: center; transition: all 0.15s;
    }
    .tp-hour:hover:not(:disabled) { border-color: var(--primary); color: var(--primary-dark); background: var(--primary-light); }
    .tp-hour.active:not(:disabled) { background: var(--primary); color: #fff; border-color: var(--primary); font-weight: 700; }
    .tp-hour:disabled { opacity: 0.3; cursor: not-allowed; }
    .tp-minute-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .tp-minute {
      padding: 8px 4px; border: 1.5px solid var(--border); border-radius: var(--radius-sm);
      background: var(--bg-secondary); font-size: 13px; font-weight: 600; color: var(--text-secondary);
      cursor: pointer; text-align: center; transition: all 0.15s;
    }
    .tp-minute:hover:not(:disabled) { border-color: var(--primary); color: var(--primary-dark); background: var(--primary-light); }
    .tp-minute.active:not(:disabled) { background: var(--primary); color: #fff; border-color: var(--primary); font-weight: 700; }
    .tp-minute:disabled { opacity: 0.3; cursor: not-allowed; }

    .price-box { background: var(--bg-secondary); padding: 16px; border-radius: var(--radius-md); margin-bottom: 20px; border: 1px solid var(--border); }
    .price-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; color: var(--text-secondary); }
    .price-row.total { border-top: 1px solid var(--border); padding-top: 12px; margin-top: 12px; font-weight: 700; font-size: 16px; color: var(--text-primary); margin-bottom: 0; }
    .widget-btn { padding: 14px; font-size: 15px; border-radius: var(--radius-md); }

    /* Calendar & Timeline Styles */
    .calendar-panel { background: #fff; border: 1.5px solid var(--primary); border-radius: var(--radius-lg); padding: 16px; margin-top: 10px; box-shadow: var(--shadow-lg); animation: slideDownFade 0.2s ease-out; }
    .cal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .cal-header span { font-size: 14px; font-weight: 700; color: var(--text-primary); }
    .cal-nav-btn { background: var(--bg-secondary); border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-weight: bold; color: var(--text-secondary); transition: 0.2s; }
    .cal-nav-btn:hover:not(:disabled) { background: var(--border); color: var(--text-primary); }
    .cal-nav-btn:disabled { opacity: 0.3; cursor: not-allowed; }
    .cal-day-names { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; margin-bottom: 8px; font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }
    .cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
    .cal-cell { position: relative; padding: 10px 4px; border: 1.5px solid transparent; border-radius: var(--radius-sm); font-size: 13px; font-weight: 600; text-align: center; cursor: pointer; background: var(--bg-secondary); color: var(--text-secondary); transition: all 0.15s; }
    .cal-cell.empty { background: transparent; pointer-events: none; border-color: transparent; }
    .cal-cell.today { border-color: var(--primary-dark); }
    .cal-cell.available:hover:not(.selected) { border-color: var(--primary); color: var(--primary-dark); }
    .cal-cell.partial:hover:not(.selected) { border-color: var(--primary); color: var(--primary-dark); }
    .cal-cell.past { opacity: 0.3; cursor: not-allowed; pointer-events: none; }
    .cal-cell.booked { opacity: 0.6; cursor: not-allowed; color: #ef4444; background: #fee2e2; text-decoration: line-through; border-color: #fca5a5; pointer-events: none; }
    .cal-cell.selected { background: var(--primary); color: #fff; border-color: var(--primary); box-shadow: 0 2px 4px rgba(245, 158, 11, 0.3); }
    .dot-indicator { position: absolute; bottom: 3px; left: 50%; transform: translateX(-50%); width: 4px; height: 4px; border-radius: 50%; background: #f97316; }
    
    .cal-legend { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; font-size: 11px; font-weight: 600; color: var(--text-muted); }
    .legend-item { display: flex; align-items: center; gap: 4px; }
    .legend-box { width: 10px; height: 10px; border-radius: 2px; }
    .legend-box.green { background: var(--bg-secondary); border: 1.5px solid var(--primary); }
    .legend-box.orange { background: var(--bg-secondary); border: 1.5px solid transparent; position: relative; }
    .legend-box.orange::after { content: ''; position: absolute; width: 4px; height: 4px; background: #f97316; border-radius: 50%; top: 50%; left: 50%; transform: translate(-50%, -50%); }
    .legend-box.red { background: #fee2e2; border: 1.5px solid #fca5a5; box-sizing: border-box; position: relative; }
    .legend-box.red::after { content: ''; position: absolute; top: 50%; left: 10%; right: 10%; height: 1px; background: #ef4444; }

    .timeline-wrapper { margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border); }
    .timeline-title { font-size: 12px; font-weight: 700; margin-bottom: 8px; color: var(--text-primary); display: flex; justify-content: space-between; }
    .timeline-bar { display: flex; height: 12px; border-radius: 6px; overflow: hidden; background: #e5e7eb; gap: 1px; }
    .tl-slot { flex: 1; height: 100%; }
    .tl-slot.avail { background: #22c55e; }
    .tl-slot.booked { background: #ef4444; }

    .unavail-list-box { margin-bottom: 20px; border: 1px solid var(--border); border-radius: var(--radius-md); overflow: hidden; }
    .unavail-header { background: var(--bg-secondary); padding: 10px 12px; font-size: 12px; font-weight: 700; color: var(--text-muted); display: flex; align-items: center; gap: 6px; border-bottom: 1px solid var(--border); }
    .unavail-item { padding: 10px 12px; font-size: 12px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
    .unavail-item:last-child { border-bottom: none; }
    .unavail-time { color: var(--text-primary); font-weight: 600; display: flex; align-items: center; gap: 6px; }
    .mini-badge { padding: 2px 6px; border-radius: 12px; font-size: 10px; font-weight: 700; }
    .mini-badge.pending { background: #fef3c7; color: #d97706; }
    .mini-badge.confirmed { background: #dbeafe; color: #1e40af; }
    .mini-badge.active { background: #bfdbfe; color: #1e3a8a; }

    .tp-hour.booked { opacity: 0.5; background: #fee2e2; color: #ef4444; text-decoration: line-through; border-color: #fca5a5; }
    .book-tag { display: block; font-size: 9px; margin-top: -2px; text-decoration: none; font-weight: bold; }

    .booking-review-box p { font-size: 14px; color: var(--text-secondary); margin-bottom: 8px; }
    .booking-review-box p strong { color: var(--text-primary); }
    .total-bar { background: var(--primary-light); color: var(--primary-dark); padding: 12px; border-radius: var(--radius-sm); font-weight: 700; font-size: 18px; margin: 16px 0 24px; text-align: center; }
    .action-buttons { display: flex; gap: 12px; }

    .success-box { text-align: center; padding: 20px 0; }
    .success-icon { font-size: 48px; margin-bottom: 16px; }
    .success-box h4 { font-size: 20px; font-weight: 700; margin-bottom: 8px; color: var(--text-primary); }
    .success-box p { font-size: 14px; color: var(--text-secondary); margin-bottom: 4px; }
    .pay-method-tag { display: inline-block; background: #dcfce7; color: #166534; padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600; margin-top: 8px; }
    .spinner-small { display: inline-block; width: 14px; height: 14px; border: 2px solid #fff; border-top-color: transparent; border-radius: 50%; animation: spin 0.8s linear infinite; }

    /* Payment Step */
    .payment-step { }
    .pay-header { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; color: var(--text-primary); }
    .pay-header h4 { font-size: 18px; font-weight: 700; margin: 0; }
    .pay-header svg { color: var(--primary-dark); }
    .pay-summary { background: var(--bg-secondary); border-radius: var(--radius-md); padding: 16px; margin-bottom: 20px; border: 1px solid var(--border); }
    .pay-summary-row { display: flex; justify-content: space-between; font-size: 14px; padding: 6px 0; color: var(--text-primary); font-weight: 600; }
    .pay-summary-row.sub { font-size: 13px; color: var(--text-muted); font-weight: 500; }
    .pay-summary-row.pay-total { border-top: 2px solid var(--primary); padding-top: 12px; margin-top: 8px; font-size: 17px; font-weight: 800; color: var(--primary-dark); }
    .pay-methods-label { font-size: 13px; font-weight: 700; color: var(--text-primary); margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
    .pay-methods { display: flex; flex-direction: column; gap: 8px; }
    .pay-method {
      display: flex; align-items: center; gap: 14px; padding: 14px 16px;
      background: var(--bg-secondary); border: 1.5px solid var(--border); border-radius: var(--radius-md);
      cursor: pointer; transition: all 0.2s; text-align: left; width: 100%;
    }
    .pay-method:hover { border-color: var(--primary); background: #fffbeb; }
    .pay-method.active { border-color: var(--primary); background: var(--primary-light); box-shadow: 0 0 0 3px rgba(234,179,8,0.15); }
    .pay-method-icon { font-size: 24px; flex-shrink: 0; }
    .pay-method-info { flex: 1; }
    .pay-method-name { display: block; font-size: 14px; font-weight: 700; color: var(--text-primary); }
    .pay-method-desc { display: block; font-size: 12px; color: var(--text-muted); margin-top: 2px; }
    .pay-radio {
      width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--border); flex-shrink: 0;
      position: relative; transition: all 0.2s;
    }
    .pay-radio.checked { border-color: var(--primary); }
    .pay-radio.checked::after {
      content: ''; position: absolute; top: 3px; left: 3px;
      width: 10px; height: 10px; border-radius: 50%; background: var(--primary);
    }

    /* Payment Forms */
    .pf-section { margin-top: 20px; padding: 20px; background: var(--bg-secondary); border-radius: var(--radius-md); border: 1px solid var(--border); }
    .pf-field { margin-bottom: 14px; }
    .pf-field label { display: block; font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
    .pf-field input, .pf-field textarea {
      width: 100%; padding: 12px 14px; border: 1.5px solid var(--border); border-radius: var(--radius-sm);
      font-size: 14px; font-weight: 500; color: var(--text-primary); outline: none; box-sizing: border-box;
      font-family: 'Inter', sans-serif; transition: border-color 0.2s;
    }
    .pf-field input:focus, .pf-field textarea:focus { border-color: var(--primary); }
    .pf-field textarea { resize: vertical; min-height: 60px; }
    .pf-error { display: block; font-size: 12px; color: #dc2626; font-weight: 500; margin-top: 4px; }
    .pf-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

    /* UPI */
    .pf-qr-box { text-align: center; padding: 16px 0; }
    .pf-qr-placeholder {
      display: inline-flex; padding: 12px; background: #fff; border: 2px solid var(--border);
      border-radius: var(--radius-md); box-shadow: var(--shadow-sm); margin-bottom: 12px;
    }
    .pf-qr-label { font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 8px; }
    .pf-timer {
      display: inline-flex; align-items: center; gap: 6px; padding: 6px 16px;
      background: #dcfce7; color: #166534; font-size: 16px; font-weight: 700;
      border-radius: 20px; font-family: 'Inter', monospace;
    }
    .pf-timer.warning { background: #fef2f2; color: #991b1b; }
    .pf-expired { font-size: 13px; color: #991b1b; margin-top: 8px; }
    .pf-link { background: none; border: none; color: var(--primary-dark); font-weight: 700; cursor: pointer; text-decoration: underline; font-size: 13px; }
    .pf-divider { text-align: center; margin: 20px 0; position: relative; }
    .pf-divider::before { content: ''; position: absolute; top: 50%; left: 0; right: 0; height: 1px; background: var(--border); }
    .pf-divider span { background: var(--bg-secondary); padding: 0 12px; position: relative; font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; }

    /* Card */
    .pf-cards-strip { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-muted); margin-top: 4px; }
    .pf-card-brand { padding: 2px 8px; background: #f1f5f9; border-radius: 4px; font-weight: 700; font-size: 11px; color: var(--text-secondary); }

    /* Net Banking */
    .pf-banks-label { font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px; }
    .pf-banks-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .pf-bank {
      display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 8px;
      background: #fff; border: 1.5px solid var(--border); border-radius: var(--radius-md);
      cursor: pointer; transition: all 0.2s; text-align: center;
    }
    .pf-bank:hover { border-color: var(--primary); }
    .pf-bank.active { border-color: var(--primary); background: var(--primary-light); box-shadow: 0 0 0 3px rgba(234,179,8,0.15); }
    .pf-bank-icon { font-size: 22px; }
    .pf-bank-name { font-size: 11px; font-weight: 700; color: var(--text-primary); line-height: 1.2; }

    /* COD */
    .pf-cod-note {
      background: #eff6ff; border: 1px solid #bfdbfe; border-radius: var(--radius-sm);
      padding: 12px 16px; font-size: 13px; color: #1e40af; font-weight: 500; margin-bottom: 16px; line-height: 1.5;
    }

    /* Reviews */
    .reviews-section { margin-top: 8px; }
    .reviews-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
    .avg-rating { display: flex; align-items: center; gap: 10px; }
    .avg-score { font-size: 36px; font-weight: 800; color: var(--text-primary); line-height: 1; }
    .avg-stars { font-size: 20px; color: #f59e0b; }
    .review-count { font-size: 14px; color: var(--text-muted); font-weight: 500; }
    .rating-breakdown { display: flex; flex-direction: column; gap: 8px; margin-bottom: 32px; padding: 20px; background: var(--bg-secondary); border-radius: var(--radius-md); border: 1px solid var(--border); }
    .rating-bar-row { display: flex; align-items: center; gap: 12px; }
    .bar-label { font-size: 13px; font-weight: 600; color: var(--text-muted); width: 30px; text-align: right; }
    .bar-track { flex: 1; height: 10px; background: var(--border); border-radius: 5px; overflow: hidden; }
    .bar-fill { height: 100%; background: #f59e0b; border-radius: 5px; transition: width 0.5s ease; }
    .bar-count { font-size: 13px; color: var(--text-muted); width: 24px; }
    .reviews-list { display: flex; flex-direction: column; gap: 16px; }
    .review-card { padding: 20px; background: var(--bg-secondary); border-radius: var(--radius-md); border: 1px solid var(--border); }
    .review-top { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
    .reviewer-avatar { width: 40px; height: 40px; border-radius: 50%; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; flex-shrink: 0; }
    .reviewer-info { flex: 1; }
    .reviewer-name { font-size: 15px; font-weight: 700; color: var(--text-primary); display: block; }
    .reviewer-meta { font-size: 12px; color: var(--text-muted); }
    .review-stars { font-size: 16px; color: #f59e0b; }
    .review-text { font-size: 14px; color: var(--text-secondary); line-height: 1.6; margin: 0; }
    .no-reviews { text-align: center; padding: 40px 20px; color: var(--text-muted); }
    .no-reviews span { font-size: 40px; display: block; margin-bottom: 12px; }
    .no-reviews p { font-size: 14px; }

    /* Review Pagination */
    .review-pagination {
      display: flex; align-items: center; justify-content: space-between;
      margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--border);
      flex-wrap: wrap; gap: 12px;
    }
    .review-page-info {
      font-size: 13px; color: var(--text-muted); font-weight: 500;
    }
    .review-page-controls {
      display: flex; align-items: center; gap: 4px;
    }
    .rev-pg-btn {
      padding: 8px 14px; border: 1px solid var(--border); background: #fff;
      border-radius: var(--radius-sm); font-size: 13px; font-weight: 600;
      color: var(--text-secondary); cursor: pointer; transition: all 0.2s;
    }
    .rev-pg-btn:hover:not(:disabled) { background: var(--bg-secondary); border-color: var(--primary); color: var(--primary-dark); }
    .rev-pg-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .rev-pg-num {
      width: 36px; height: 36px; border: 1px solid var(--border); background: #fff;
      border-radius: var(--radius-sm); font-size: 14px; font-weight: 600;
      color: var(--text-secondary); cursor: pointer; transition: all 0.2s;
      display: flex; align-items: center; justify-content: center;
    }
    .rev-pg-num:hover { background: var(--bg-secondary); border-color: var(--primary); }
    .rev-pg-num.active {
      background: var(--primary); color: #fff; border-color: var(--primary);
      box-shadow: 0 2px 8px rgba(245,158,11,0.3);
    }

    .write-review-section {
      background: var(--bg-secondary); padding: 24px; border-radius: var(--radius-md);
      margin-top: 24px; border: 1px dashed var(--primary); display: flex; flex-direction: column; gap: 16px;
    }
    .write-review-section h3 { margin: 0; font-size: 16px; font-weight: 700; color: var(--text-primary); }
    .review-stars-select { display: flex; gap: 8px; }
    .star-btn { 
      background: #fff; border: 1px solid var(--border); color: var(--border);
      width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
      font-size: 24px; cursor: pointer; transition: all 0.2s;
    }
    .star-btn:hover { border-color: var(--primary); color: #fcd34d; }
    .star-btn.selected { background: var(--primary); color: #fff; border-color: var(--primary); box-shadow: 0 4px 12px rgba(245,158,11,0.3); }
    .review-textarea { resize: vertical; min-height: 80px; }

    /* Owner-to-Owner Card */
    .owner-info-card {
      text-align: center;
      padding: 24px 16px;
      background: var(--bg-secondary);
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      margin-bottom: 20px;
    }
    .oic-icon { font-size: 48px; margin-bottom: 12px; }
    .owner-info-card h4 { font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
    .oic-rate { font-size: 14px; color: var(--primary-dark); font-weight: 600; margin-bottom: 12px; }
    .oic-desc { font-size: 13px; color: var(--text-muted); line-height: 1.6; margin: 0; }
    .chat-owner-btn {
      font-size: 16px !important;
      padding: 16px !important;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .oic-features {
      margin-top: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .oic-feat {
      font-size: 13px;
      color: var(--text-secondary);
      padding: 8px 12px;
      background: var(--bg-secondary);
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
    }

    @media (max-width: 900px) {
      .detail-grid { grid-template-columns: 1fr; }
      .detail-right { position: static; }
      .hero-image-box { height: 260px; }
      .eq-header-name { font-size: 22px; }
      .eq-details-price { font-size: 20px; }
      .policy-tier { flex-wrap: wrap; }
      .reviews-header { flex-direction: column; align-items: flex-start; }
    }
  `]
})
export class EquipmentDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);
  private mockData = inject(MockDataService);
  public auth = inject(AuthService);
  private toast = inject(ToastService);
  private stats = inject(PlatformStatsService);
  private notif = inject(NotificationService);

  reviewMode = signal(false);
  reviewBookingId = signal<number | null>(null);
  newReviewRating = signal(5);
  newReviewComment = signal('');

  equipment = signal<Equipment | null>(null);
  loading = signal(true);
  currentStep = signal(1);
  bookingInProgress = signal(false);
  paymentProcessing = signal(false);
  confirmedBookingId = signal<number | null>(null);
  selectedPaymentMethod = signal('UPI');
  validationError = signal<string>('');

  // Owner viewing another owner's equipment
  isOwnerViewingOther = computed(() => {
    const eq = this.equipment();
    return this.auth.hasRole('OWNER' as any) && eq != null && eq.ownerId !== this.auth.user()?.id;
  });

  // Owner viewing their own equipment
  isOwnerViewingOwn = computed(() => {
    const eq = this.equipment();
    return this.auth.hasRole('OWNER' as any) && eq != null && eq.ownerId === this.auth.user()?.id;
  });

  // Farmer viewing equipment
  isFarmerViewing = computed(() => {
    return this.auth.hasRole('FARMER' as any);
  });

  goToChat() {
    const eq = this.equipment();
    if (eq) {
      this.router.navigate(['/chat'], { queryParams: { equipmentId: eq.id, ownerId: eq.ownerId } });
    }
  }

  paymentMethods = [
    { id: 'UPI', name: 'UPI', desc: 'Google Pay, PhonePe, Paytm', icon: '📱' },
    { id: 'CARD', name: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay', icon: '💳' },
    { id: 'NET_BANKING', name: 'Net Banking', desc: 'All major banks supported', icon: '🏦' },
    { id: 'CASH', name: 'Cash on Delivery', desc: 'Pay when equipment arrives', icon: '💵' },
  ];

  formatLocation(eq: Equipment): string {
    if (eq.location === eq.district) {
      const fallback = DISTRICT_CITIES[eq.district]?.[0] || eq.district;
      return `${fallback}, ${eq.district}`;
    }
    return `${eq.location}, ${eq.district}`;
  }

  startDateTime = signal('');
  endDateTime = signal('');

  // Separate date & time signals
  startDate = signal('');
  startHour = signal<number | null>(null);
  startMinute = signal(0);
  endDate = signal('');
  endHour = signal<number | null>(null);
  endMinute = signal(0);
  activeTimePicker = signal<'start' | 'end' | null>(null);

  // Calendar System
  existingBookings = signal<Booking[]>([]);
  // Only show CONFIRMED/CANCELLED bookings in the "Unavailable Dates" list (not PENDING)
  confirmedBookings = computed(() => this.existingBookings().filter(b => b.status === 'CONFIRMED' || b.status === 'CANCELLED'));

  // Format array-based dates and filter to only show overlaps for the currently selected dates
  relevantUnavailableBookings = computed(() => {
    const sDate = this.startDate();
    const eDate = this.endDate();
    const confirmed = this.confirmedBookings();

    if (!sDate && !eDate) return [];

    return confirmed.map(b => {
      // The API returns startDateTime from the Java LocalDateTime, ensure we map it correctly
      const backendStart = (b as any).startDateTime || b.startTime;
      const backendEnd = (b as any).endDateTime || b.endTime;

      const bStartStr = Array.isArray(backendStart) ? this.formatArrayDate(backendStart) : String(backendStart);
      const bEndStr = Array.isArray(backendEnd) ? this.formatArrayDate(backendEnd) : String(backendEnd);

      return { ...b, startTime: bStartStr, endTime: bEndStr };
    }).filter(b => {
      const bStartStr = b.startTime.substring(0, 10);
      const bEndStr = b.endTime.substring(0, 10);

      return (sDate && sDate >= bStartStr && sDate <= bEndStr) ||
        (eDate && eDate >= bStartStr && eDate <= bEndStr);
    });
  });

  public formatAdminDate(val: any): string {
    if (Array.isArray(val)) {
      return this.formatArrayDate(val);
    }
    return val;
  }

  private formatArrayDate(arr: any[]): string {
    if (!arr || arr.length < 3) return '';
    const y = arr[0];
    const m = String(arr[1]).padStart(2, '0');
    const d = String(arr[2]).padStart(2, '0');
    const h = arr[3] != null ? String(arr[3]).padStart(2, '0') : '00';
    const min = arr[4] != null ? String(arr[4]).padStart(2, '0') : '00';
    return `${y}-${m}-${d}T${h}:${min}:00`;
  }

  activeCalendar = signal<'start' | 'end' | null>(null);
  currentCalendarMonth = signal(new Date().getMonth());
  currentCalendarYear = signal(new Date().getFullYear());
  weekDays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  currentMonthName = computed(() => {
    return new Date(this.currentCalendarYear(), this.currentCalendarMonth()).toLocaleString('default', { month: 'long', year: 'numeric' });
  });

  // Derived calendar methods
  getCalendarDays(month: number, year: number): number[] {
    let firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    firstDay = firstDay === 0 ? 6 : firstDay - 1; // Mon=0, Tue=1... Sun=6
    const days: number[] = new Array(firstDay).fill(0);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }

  isPrevMonthDisabled(): boolean {
    const now = new Date();
    return this.currentCalendarYear() < now.getFullYear() ||
      (this.currentCalendarYear() === now.getFullYear() && this.currentCalendarMonth() <= now.getMonth());
  }

  prevMonth() {
    if (this.isPrevMonthDisabled()) return;
    let m = this.currentCalendarMonth() - 1;
    let y = this.currentCalendarYear();
    if (m < 0) { m = 11; y--; }
    this.currentCalendarMonth.set(m);
    this.currentCalendarYear.set(y);
  }

  nextMonth() {
    let m = this.currentCalendarMonth() + 1;
    let y = this.currentCalendarYear();
    if (m > 11) { m = 0; y++; }
    this.currentCalendarMonth.set(m);
    this.currentCalendarYear.set(y);
  }

  formatDate(day: number, month: number, year: number): string {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  isToday(day: number, month: number, year: number): boolean {
    const today = new Date();
    return today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
  }

  getBookingsForDate(dateStr: string): Booking[] {
    return this.existingBookings().filter(b => {
      // The API returns startDateTime from the Java LocalDateTime, map it safely
      const backendStart = (b as any).startDateTime || b.startTime;
      const backendEnd = (b as any).endDateTime || b.endTime;
      const bStartStr = Array.isArray(backendStart) ? this.formatArrayDate(backendStart) : String(backendStart);
      const bEndStr = Array.isArray(backendEnd) ? this.formatArrayDate(backendEnd) : String(backendEnd);

      const dStart = bStartStr.substring(0, 10);
      const dEnd = bEndStr.substring(0, 10);
      return dateStr >= dStart && dateStr <= dEnd;
    });
  }

  isHourBookedOnDate(dateStr: string, hour: number): boolean {
    const timeStart = new Date(`${dateStr}T${String(hour).padStart(2, '0')}:00:00`).getTime();
    const timeEnd = timeStart + (60 * 60 * 1000);

    return this.existingBookings().some(b => {
      const backendStart = (b as any).startDateTime || b.startTime;
      const backendEnd = (b as any).endDateTime || b.endTime;
      const bStartStr = Array.isArray(backendStart) ? this.formatArrayDate(backendStart) : String(backendStart);
      const bEndStr = Array.isArray(backendEnd) ? this.formatArrayDate(backendEnd) : String(backendEnd);

      const bStartObj = new Date(bStartStr);
      const bEndObj = new Date(bEndStr);
      // Ensure we check full overlap against actual JS dates
      return Math.max(timeStart, bStartObj.getTime()) < Math.min(timeEnd, bEndObj.getTime());
    });
  }

  getBookedHourCount(dateStr: string): number {
    let count = 0;
    // Count exact operating hours
    for (let h = 6; h <= 19; h++) {
      if (this.isHourBookedOnDate(dateStr, h)) count++;
    }
    return count;
  }

  getDayStatus(day: number, month: number, year: number): 'past' | 'booked' | 'partial' | 'available' {
    if (day === 0) return 'past';
    const dateStr = this.formatDate(day, month, year);
    // Use strictly the end of day for past checks
    const dateObj = new Date(year, month, day, 23, 59, 59);
    if (dateObj.getTime() < new Date().getTime()) return 'past';

    const bookedHours = this.getBookedHourCount(dateStr);
    if (bookedHours >= 14) return 'booked';
    if (bookedHours > 0) return 'partial';
    return 'available';
  }

  selectDateStr(dateStr: string, target: 'start' | 'end') {
    if (target === 'start') {
      this.startDate.set(dateStr);
      this.startHour.set(null);
      this.startMinute.set(0);
      this.activeCalendar.set(null);
      this.activeTimePicker.set('start');
    } else {
      this.endDate.set(dateStr);
      this.endHour.set(null);
      this.endMinute.set(0);
      this.activeCalendar.set(null);
      this.activeTimePicker.set('end');
    }
    this.buildStartDateTime();
    this.buildEndDateTime();
  }

  toggleCalendar(target: 'start' | 'end') {
    if (this.activeCalendar() === target) this.activeCalendar.set(null);
    else { this.activeCalendar.set(target); this.activeTimePicker.set(null); }
  }
  availableHours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  availableMinutes = [0, 15, 30, 45];

  categoryGradient = computed(() => {
    const eq = this.equipment();
    return eq ? (TYPE_GRADIENT[eq.type] || 'linear-gradient(135deg,#F1F5F9,#E2E8F0)') : '';
  });

  categoryIcon = computed(() => {
    const eq = this.equipment();
    return eq ? (TYPE_ICONS[eq.type] || '🔧') : '';
  });

  getImage(eq: Equipment): string { return eq.imageUrl || CATEGORY_IMAGES[eq.type] || CATEGORY_IMAGES['DEFAULT']; }

  minDateTime = computed(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 60);
    return this.toLocalDateTimeString(now);
  });

  durationHours = computed(() => {
    const s = this.startDateTime(), e = this.endDateTime();
    if (!s || !e) return 0;
    const diffMs = new Date(e).getTime() - new Date(s).getTime();
    return diffMs <= 0 ? 0 : Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;
  });

  baseCost = computed(() => {
    const eq = this.equipment();
    if (!eq) return 0;

    // Exact algorithm from backend: BookingServiceImpl.java calculateBaseCost()
    const totalHours = this.durationHours();
    const hourlyRate = eq.hourlyRate;
    const dailyRate = eq.dailyRate || (hourlyRate * 8); // Backend uses hourlyRate * 8 as default

    if (totalHours <= 8) {
      return Math.round((totalHours * hourlyRate) * 100) / 100;
    }

    const fullDays = Math.floor(totalHours / 24);
    const remainingHours = totalHours - (fullDays * 24);

    let cost = fullDays * dailyRate;
    if (remainingHours > 8) {
      cost += dailyRate;
    } else {
      cost += remainingHours * hourlyRate;
    }

    return Math.round(cost * 100) / 100;
  });

  platformFee = computed(() => Math.round(this.baseCost() * 0.07 * 100) / 100);
  gstAmount = computed(() => Math.round((this.baseCost() + this.platformFee()) * 0.18 * 100) / 100);
  totalCost = computed(() => Math.round((this.baseCost() + this.platformFee() + this.gstAmount()) * 100) / 100);

  canProceed = computed(() => this.durationHours() > 0 && !this.validationError() && !!this.startDateTime() && !!this.endDateTime() && this.equipment()?.status === 'AVAILABLE');

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const queryReviewMode = this.route.snapshot.queryParams['reviewMode'];
    const queryBookingId = this.route.snapshot.queryParams['bookingId'];

    if (queryReviewMode === 'true') this.reviewMode.set(true);
    if (queryBookingId) this.reviewBookingId.set(Number(queryBookingId));

    if (!idParam || isNaN(Number(idParam))) {
      this.loading.set(false);
      return;
    }
    this.api.getEquipmentById(Number(idParam)).subscribe(eq => {
      if (!eq || (eq as any).__apiError) {
        const mockEq = this.mockData.getEquipment().find((e: any) => e.id === Number(idParam));
        if (mockEq) {
          eq = mockEq;
        } else {
          this.toast.show('Equipment unavailable or failed to load. It may have been removed.', 'error');
          this.router.navigate(['/equipment']);
          this.loading.set(false);
          return;
        }
      } else {
        // Always overlay mock updates (e.g. status changes) on top of API data
        const mockOverride = this.mockData.getEquipment().find((e: any) => e.id === Number(idParam));
        if (mockOverride) {
          eq = { ...eq, ...mockOverride };
        }
      }

      this.equipment.set(eq);
      this.loading.set(false);

      if (eq) {
        this.generateReviews(eq);

        // Fetch active bookings for calendar
        this.api.getBookingsByEquipment(eq.id).subscribe(bookings => {
          const realBookings = bookings && bookings.length > 0 ? bookings : [];
          const mockBookings = this.mockData.getBookings().filter(b => Number(b.equipmentId) === Number(eq.id));
          const combined = [...realBookings, ...mockBookings];
          const unique = Array.from(new Map(combined.map(item => [`${item.id}`, item])).values());

          this.existingBookings.set(unique.filter(b => ['PENDING', 'CONFIRMED', 'ACTIVE'].includes(b.status)));
          this.validateDates(); // Trigger validation immediately if applicable
        });

        // --- Session Draft Restoration ---
        // If they were bounced to Login mid-booking, grab their specific active data back!
        const draftStr = sessionStorage.getItem(`kr_booking_draft_${eq.id}`);
        if (draftStr && this.auth.isLoggedIn()) {
          try {
            const draft = JSON.parse(draftStr);
            if (draft.startDate) this.startDate.set(draft.startDate);
            if (draft.startHour !== null) this.startHour.set(draft.startHour);
            if (draft.startMinute !== null) this.startMinute.set(draft.startMinute);
            if (draft.endDate) this.endDate.set(draft.endDate);
            if (draft.endHour !== null) this.endHour.set(draft.endHour);
            if (draft.endMinute !== null) this.endMinute.set(draft.endMinute);

            this.buildStartDateTime();
            this.buildEndDateTime();

            // Erase to prevent infinite draft loops later
            sessionStorage.removeItem(`kr_booking_draft_${eq.id}`);

            // Pre-advance them exactly where they left off if validation securely passes
            if (this.canProceed() && !this.auth.hasRole('OWNER')) {
              // Trigger a small timeout to ensure Angular change detection catches the signal updates
              setTimeout(() => {
                this.currentStep.set(draft.step || 2);
              }, 50);
            }
          } catch (e) { }
        }
      }
    });
  }

  // Reviews data
  reviews = signal<{ id: number; name: string; district: string; date: string; rating: number; comment: string }[]>([]);
  reviewPage = signal(1);
  private REVIEWS_PER_PAGE = 5;

  /** Reviews for the current page */
  paginatedReviews = computed(() => {
    const all = this.reviews();
    const page = this.reviewPage();
    const start = (page - 1) * this.REVIEWS_PER_PAGE;
    return all.slice(start, start + this.REVIEWS_PER_PAGE);
  });

  /** Total number of review pages */
  totalReviewPages = computed(() => Math.ceil(this.reviews().length / this.REVIEWS_PER_PAGE));

  /** Array of page numbers for rendering pagination buttons */
  reviewPageNumbers = computed(() => {
    const total = this.totalReviewPages();
    return Array.from({ length: total }, (_, i) => i + 1);
  });

  avgRating = computed(() => {
    const r = this.reviews();
    if (r.length === 0) return '0.0';
    return (r.reduce((sum, rv) => sum + rv.rating, 0) / r.length).toFixed(1);
  });

  getStars(rating: number | string): string {
    const r = typeof rating === 'string' ? parseFloat(rating) : rating;
    const full = Math.floor(r);
    const half = r % 1 >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
  }

  getRatingCount(star: number): number {
    return this.reviews().filter(r => Math.floor(r.rating) === star).length;
  }

  getRatingPercent(star: number): number {
    const total = this.reviews().length;
    return total === 0 ? 0 : (this.getRatingCount(star) / total) * 100;
  }

  private generateReviews(eq: Equipment) {
    const farmerNames = [
      'Ramesh Patil', 'Sanjay Kumar', 'Priya Deshpande', 'Anil Jadhav', 'Sunita Pawar',
      'Vijay Shirke', 'Deepak More', 'Kavita Bhosale', 'Mahesh Gaikwad', 'Rekha Shinde'
    ];
    const districts = ['Pune', 'Nashik', 'Sangli', 'Satara', 'Solapur', 'Kolhapur', 'Osmanabad', 'Latur'];
    const positiveComments = [
      `The ${eq.name} worked perfectly on my 4-acre farm. Very well maintained by the owner. Will book again!`,
      `Good condition equipment. Delivered on time. The owner was very helpful with operating instructions.`,
      `Excellent value for money at ₹${eq.hourlyRate}/hr. Saved me a lot compared to buying my own.`,
      `Used this ${eq.type.toLowerCase()} for 2 days. It performed beyond expectations. Highly recommended!`,
      `Very reliable equipment. The booking process was smooth and cancellation policy is fair.`,
      `This equipment made our harvest season so much easier. The hourly rate is very reasonable for the quality.`,
      `Owner is very professional. Equipment was clean and ready to use when it arrived. Great experience!`,
      `I've rented this ${eq.type.toLowerCase()} twice now. Consistent quality every time. My go-to for heavy work.`
    ];
    const mixedComments = [
      `Good equipment overall. Minor delays in delivery but the owner was apologetic. Quality of work was solid.`,
      `Decent performance. Could use some maintenance but got the job done for my small farm.`,
      `Fair pricing. Equipment arrived a bit late but worked well once started. Would consider booking again.`
    ];

    // Generate 3-8 reviews seeded by equipment ID for consistency
    const seed = eq.id;
    const count = 3 + (seed % 6);
    const generatedReviews = [];
    for (let i = 0; i < count; i++) {
      const idx = (seed * 7 + i * 13) % farmerNames.length;
      const distIdx = (seed * 3 + i * 7) % districts.length;
      const rating = i < count - 1 ? (4 + ((seed + i) % 2)) : (3 + (seed % 2));
      const commentPool = rating >= 4 ? positiveComments : mixedComments;
      const commentIdx = (seed * 5 + i * 11) % commentPool.length;
      const daysAgo = 3 + i * 7 + (seed % 10);
      const reviewDate = new Date();
      reviewDate.setDate(reviewDate.getDate() - daysAgo);

      generatedReviews.push({
        id: i + 1,
        name: farmerNames[idx],
        district: districts[distIdx],
        date: reviewDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        rating,
        comment: commentPool[commentIdx]
      });
    } // Closed the for loop properly

    // Check for locally persistent reviews
    const storedReviewsStr = localStorage.getItem(`kr_eq_reviews_custom_${eq.id}`);
    const customReviews = storedReviewsStr ? JSON.parse(storedReviewsStr) : [];

    // Merge local user-submitted reviews with the generic AI-generated ones
    this.reviews.set([...customReviews, ...generatedReviews]);
    this.reviewPage.set(1);
  }

  submitReview() {
    if (!this.newReviewComment().trim()) {
      this.toast.show('Please write a comment for your review.', 'error');
      return;
    }

    const newRev = {
      id: this.reviews().length + 100,
      name: this.auth.user()?.fullName || 'Anonymous Farmer',
      district: this.auth.user()?.district || 'Maharashtra',
      date: 'Just now',
      rating: this.newReviewRating(),
      comment: this.newReviewComment().trim()
    };

    // Prepend the new review dynamically so they see it instantly without refresh
    this.reviews.update(list => [newRev, ...list]);

    // Save locally to storage so it dynamically persists exactly for this equipment on page reload
    const activeEqId = this.equipment()?.id;
    if (activeEqId) {
      const storedReviewsStr = localStorage.getItem(`kr_eq_reviews_custom_${activeEqId}`);
      const customReviews = storedReviewsStr ? JSON.parse(storedReviewsStr) : [];
      customReviews.unshift(newRev);
      localStorage.setItem(`kr_eq_reviews_custom_${activeEqId}`, JSON.stringify(customReviews));
    }

    // Process backend hook (offline fallback handled in NotificationService)
    if (this.reviewBookingId()) {
      this.notif.markAsReviewed(this.reviewBookingId()!);
    }

    this.toast.show('Thank you! Your verified review has been published.', 'success');
    this.reviewMode.set(false);
  }

  setStart(val: string) { this.startDateTime.set(val); this.validateDates(); }
  setEnd(val: string) { this.endDateTime.set(val); this.validateDates(); }

  // Date change handlers
  onStartDateChange(event: Event) {
    this.startDate.set((event.target as HTMLInputElement).value);
    this.buildStartDateTime();
  }
  onEndDateChange(event: Event) {
    this.endDate.set((event.target as HTMLInputElement).value);
    this.buildEndDateTime();
  }

  selectStartHour(h: number) {
    this.startHour.set(h);
    this.buildStartDateTime();
  }
  selectStartMinute(m: number) {
    this.startMinute.set(m);
    this.buildStartDateTime();
    this.activeTimePicker.set(null);
  }
  selectEndHour(h: number) {
    this.endHour.set(h);
    this.buildEndDateTime();
  }
  selectEndMinute(m: number) {
    this.endMinute.set(m);
    this.buildEndDateTime();
    this.activeTimePicker.set(null);
  }

  toggleTimePicker(which: 'start' | 'end') {
    this.activeTimePicker.set(this.activeTimePicker() === which ? null : which);
  }

  isTimeDisabled(which: 'start' | 'end', type: 'hour' | 'minute', val: number): boolean {
    const dStr = which === 'start' ? this.startDate() : this.endDate();
    if (!dStr) return false;

    const selectedDate = new Date(dStr);
    const now = new Date();

    // Check against NOW if the selected date is today
    let disabledByNow = false;
    if (selectedDate.toDateString() === now.toDateString()) {
      if (type === 'hour') {
        disabledByNow = val < now.getHours();
      } else {
        const selectedHour = which === 'start' ? this.startHour() : this.endHour();
        if (selectedHour === now.getHours()) {
          disabledByNow = val <= now.getMinutes();
        } else if (selectedHour !== null && selectedHour < now.getHours()) {
          disabledByNow = true;
        }
      }
    }

    if (disabledByNow) return true;

    // For 'end', check against 'start' time to ensure end isn't before start
    if (which === 'end') {
      const sStr = this.startDate();
      if (!sStr) return false;
      const startDateObj = new Date(sStr);

      if (selectedDate.toDateString() === startDateObj.toDateString()) {
        const sHour = this.startHour();
        const sMin = this.startMinute();

        if (sHour === null) return false;

        if (type === 'hour') {
          return val < sHour;
        } else {
          const selectedHour = this.endHour();
          if (selectedHour === sHour) {
            return val <= sMin;
          } else if (selectedHour !== null && selectedHour < sHour) {
            return true;
          }
        }
      }
    }

    return false;
  }

  buildStartDateTime() {
    const d = this.startDate(), h = this.startHour();
    if (d && h !== null) {
      this.startDateTime.set(`${d}T${String(h).padStart(2, '0')}:${String(this.startMinute()).padStart(2, '0')}:00`);
      this.validateDates();
    }
  }
  buildEndDateTime() {
    const d = this.endDate(), h = this.endHour();
    if (d && h !== null) {
      this.endDateTime.set(`${d}T${String(h).padStart(2, '0')}:${String(this.endMinute()).padStart(2, '0')}:00`);
      this.validateDates();
    }
  }

  formatTime(h: number, m: number): string {
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
  }
  formatHourLabel(h: number): string {
    if (h === 0) return '12 AM';
    if (h < 12) return `${h} AM`;
    if (h === 12) return '12 PM';
    return `${h - 12} PM`;
  }

  minDate(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  validateDates(): void {
    const s = this.startDateTime(), e = this.endDateTime();
    if (!s || !e) {
      this.validationError.set('');
      return;
    }
    const start = new Date(s), end = new Date(e), now = new Date();
    if (start <= now) { this.validationError.set('Start time must be in the future.'); return; }
    if (end <= start) { this.validationError.set('End time must be after start time.'); return; }

    const diffHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    if (diffHours < 2) { this.validationError.set('Minimum booking duration is 2 hours.'); return; }
    if (diffHours > 72) { this.validationError.set('Maximum booking duration is 72 hours.'); return; }

    const sHour = start.getHours(), eHour = end.getHours(), eMin = end.getMinutes();
    if (sHour < 6 || sHour >= 20 || eHour < 6 || eHour > 20 || (eHour === 20 && eMin > 0)) {
      this.validationError.set('Operating hours are 6:00 AM to 8:00 PM.'); return;
    }

    // Check overlaps
    for (const b of this.existingBookings()) {
      const bStart = new Date(b.startTime).getTime();
      const bEnd = new Date(b.endTime).getTime();
      if (Math.max(start.getTime(), bStart) < Math.min(end.getTime(), bEnd)) {
        const bStartFmt = new Date(b.startTime).toLocaleString();
        const bEndFmt = new Date(b.endTime).toLocaleString();
        this.validationError.set(`Dates overlap with an existing booking from ${bStartFmt} to ${bEndFmt}`);
        return;
      }
    }

    this.validationError.set('');
  }

  proceedToReview(): void { if (this.canProceed()) this.currentStep.set(2); }

  proceedToPayment(): void {
    const eq = this.equipment();
    if (!eq) return;

    if (!this.auth.isLoggedIn()) {
      // Snapshot the exact dates/times they entered and store in volatile RAM
      this.saveDraft();

      // Bounce them cleanly to authentication!
      this.router.navigate(['/auth'], { queryParams: { returnUrl: `/equipment/${eq.id}` } });
      return;
    }
    if (this.auth.hasRole('OWNER')) {
      this.toast.show('Owners cannot book equipment. Login as a Farmer.', 'error');
      return;
    }

    this.bookingInProgress.set(true);
    const bookingRequest: BookingRequest = {
      equipmentId: eq.id, farmerId: this.auth.user()!.id,
      startDateTime: this.startDateTime(),
      endDateTime: this.endDateTime()
    };

    this.api.createBooking(bookingRequest).subscribe((booking: any) => {
      this.bookingInProgress.set(false);
      if (!booking || booking.__apiError) {
        // Fall back to simulation mode if API fails (e.g., equipment only exists in mock data)
        const simReq: Partial<Booking> = {
          ...bookingRequest,
          equipmentName: eq.name,
          farmerName: this.auth.user()!.fullName,
          totalHours: this.durationHours(),
          baseCost: this.baseCost(),
          platformFee: this.platformFee(),
          totalCost: this.totalCost()
        };
        const newBooking = this.mockData.createBooking(simReq);
        this.confirmedBookingId.set(newBooking.id);
        this.confirmedBookingTotalCost.set(newBooking.totalCost);
        this.currentStep.set(3);
        this.toast.show('Booking processed in Simulation Mode', 'info');
        return;
      }
      this.confirmedBookingId.set(booking.id);
      this.confirmedBookingTotalCost.set(booking.totalCost);
      this.currentStep.set(3);
    });
  }

  // ===== PAYMENT FORM SIGNALS =====
  // Booking API Response
  confirmedBookingTotalCost = signal<number | null>(null);

  // UPI
  showUpiQr = signal(false);
  upiId = signal('');
  upiIdError = signal('');
  upiTimeLeft = signal(300);
  private upiInterval: any = null;
  qrPattern: boolean[][] = [];

  // Card
  cardNumber = signal('');
  cardNumberError = signal('');
  cardExpiry = signal('');
  cardExpiryError = signal('');
  cardCvv = signal('');
  cardCvvError = signal('');
  cardName = signal('');

  // Net Banking
  simulatingBankRedirect = signal(false);
  selectedBank = signal('');
  nbDetail = signal('');
  nbError = signal('');
  banks = [
    { id: 'SBI', name: 'SBI', icon: '🏦' },
    { id: 'HDFC', name: 'HDFC', icon: '🏫' },
    { id: 'ICICI', name: 'ICICI', icon: '🏪' },
    { id: 'AXIS', name: 'Axis', icon: '🏨' },
    { id: 'BOB', name: 'BOB', icon: '🏛️' },
    { id: 'PNB', name: 'PNB', icon: '🏤' },
    { id: 'KOTAK', name: 'Kotak', icon: '🏦' },
    { id: 'UNION', name: 'Union', icon: '🏫' },
    { id: 'OTHER', name: 'Other', icon: '⚙️' },
  ];

  // COD
  codFirstName = signal('');
  codLastName = signal('');
  codPhone = signal('');
  codPhoneError = signal('');
  codAddress1 = signal('');
  codAddress2 = signal('');
  codPincode = signal('');
  codPincodeError = signal('');
  codDistrict = signal('');
  paymentFormError = signal('');

  getValue(event: Event): string { return (event.target as HTMLInputElement).value; }

  ngOnDestroy(): void {
    this.clearUpiTimer();
    this.saveDraft();
  }

  saveDraft() {
    const eq = this.equipment();
    if (!eq) return;
    if (this.confirmedBookingId()) return; // Don't save draft if successfully booked!

    if (this.startDate() || this.endDate()) {
      sessionStorage.setItem(`kr_booking_draft_${eq.id}`, JSON.stringify({
        startDate: this.startDate(),
        startHour: this.startHour(),
        startMinute: this.startMinute(),
        endDate: this.endDate(),
        endHour: this.endHour(),
        endMinute: this.endMinute(),
        step: this.currentStep()
      }));
    }
  }

  clearUpiTimer() { if (this.upiInterval) { clearInterval(this.upiInterval); this.upiInterval = null; } }

  startUpiTimer() {
    this.clearUpiTimer();
    this.upiTimeLeft.set(300);
    this.generateQrPattern();
    this.upiInterval = setInterval(() => {
      const t = this.upiTimeLeft();
      if (t <= 0) { this.clearUpiTimer(); return; }
      this.upiTimeLeft.set(t - 1);
    }, 1000);
  }

  generateQrPattern() {
    this.qrPattern = [];
    for (let r = 0; r < 22; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < 22; c++) {
        // Position detection patterns (corners)
        const inCorner = (r < 7 && c < 7) || (r < 7 && c > 14) || (r > 14 && c < 7);
        row.push(inCorner ? ((r === 0 || r === 6 || c === 0 || c === 6 || c === 15 || c === 21 || (r >= 2 && r <= 4 && c >= 2 && c <= 4) || (r >= 2 && r <= 4 && c >= 17 && c <= 19) || (r >= 16 && r <= 18 && c >= 2 && c <= 4)) ? true : false) : Math.random() > 0.45);
      }
      this.qrPattern.push(row);
    }
  }

  formatCountdown(seconds: number): string {
    if (seconds <= 0) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  showQrAndStartTimer() {
    this.showUpiQr.set(true);
    this.startUpiTimer();
  }

  onPaymentMethodSelect(id: string) {
    this.selectedPaymentMethod.set(id);
    this.paymentFormError.set('');
    this.clearUpiTimer();
    this.showUpiQr.set(false);
  }

  // UPI validation
  onUpiIdInput(e: Event) {
    const v = this.getValue(e);
    this.upiId.set(v);
    if (v && !/^[a-zA-Z0-9.\-_]+@[a-zA-Z]{2,}$/.test(v)) {
      this.upiIdError.set('Enter valid UPI ID (e.g. name@upi)');
    } else { this.upiIdError.set(''); }
  }

  // Card validation
  onCardNumberInput(e: Event) {
    let v = this.getValue(e).replace(/\D/g, '');
    if (v.length > 16) v = v.slice(0, 16);
    const formatted = v.replace(/(\d{4})(?=\d)/g, '$1 ');
    this.cardNumber.set(formatted);
    if (v.length > 0 && v.length < 13) {
      this.cardNumberError.set('Card number too short');
    } else if (v.length >= 13 && !this.luhnCheck(v)) {
      this.cardNumberError.set('Invalid card number');
    } else { this.cardNumberError.set(''); }
  }

  luhnCheck(num: string): boolean {
    let sum = 0; let alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
      let n = parseInt(num[i], 10);
      if (alt) { n *= 2; if (n > 9) n -= 9; }
      sum += n; alt = !alt;
    }
    return sum % 10 === 0;
  }

  onCardExpiryInput(e: Event) {
    let v = this.getValue(e).replace(/\D/g, '');
    if (v.length > 4) v = v.slice(0, 4);
    if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2);
    this.cardExpiry.set(v);
    if (v.length === 5) {
      const [mm, yy] = v.split('/');
      const month = parseInt(mm, 10), year = parseInt('20' + yy, 10);
      const now = new Date();
      if (month < 1 || month > 12) { this.cardExpiryError.set('Invalid month'); }
      else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
        this.cardExpiryError.set('Card expired');
      } else { this.cardExpiryError.set(''); }
    } else if (v.length > 0) { this.cardExpiryError.set('Use MM/YY format'); }
    else { this.cardExpiryError.set(''); }
  }

  onCardCvvInput(e: Event) {
    const v = this.getValue(e).replace(/\D/g, '').slice(0, 4);
    this.cardCvv.set(v);
    if (v.length > 0 && v.length < 3) { this.cardCvvError.set('CVV must be 3-4 digits'); }
    else { this.cardCvvError.set(''); }
  }

  // COD validation
  onCodPhoneInput(e: Event) {
    const v = this.getValue(e).replace(/\D/g, '').slice(0, 10);
    this.codPhone.set(v);
    if (v.length > 0 && v.length < 10) { this.codPhoneError.set('Enter 10-digit phone number'); }
    else if (v.length === 10 && !/^[6-9]/.test(v)) { this.codPhoneError.set('Invalid phone number'); }
    else { this.codPhoneError.set(''); }
  }

  onCodPincodeInput(e: Event) {
    const v = this.getValue(e).replace(/\D/g, '').slice(0, 6);
    this.codPincode.set(v);
    if (v.length > 0 && v.length < 6) { this.codPincodeError.set('Pincode must be 6 digits'); }
    else { this.codPincodeError.set(''); }
  }

  // Net banking real-time validation
  onNbDetailInput(e: Event) {
    let v = this.getValue(e).trim();
    const bId = this.selectedBank();
    const target = e.target as HTMLInputElement;

    if (bId === 'HDFC' || bId === 'ICICI') {
      v = v.replace(/\D/g, '').slice(0, 9);
      target.value = v;
      this.nbDetail.set(v);
      if (v.length > 0 && v.length < 8) this.nbError.set('Customer ID must be 8-9 digits');
      else this.nbError.set('');
    } else if (bId === 'KOTAK' || bId === 'AXIS') {
      v = v.replace(/\D/g, '').slice(0, 9);
      target.value = v;
      this.nbDetail.set(v);
      if (v.length > 0 && v.length < 9) this.nbError.set('CRN/Customer ID must be exactly 9 digits');
      else this.nbError.set('');
    } else if (bId === 'SBI' || bId === 'BOB' || bId === 'PNB') {
      v = v.replace(/[^a-zA-Z0-9]/g, '').slice(0, 20);
      target.value = v;
      this.nbDetail.set(v);
      if (v.length > 0 && v.length < 6) this.nbError.set('User ID must be 6-20 alphanumeric characters');
      else this.nbError.set('');
    } else {
      this.nbDetail.set(v);
      if (v.length > 0 && v.length < 3) this.nbError.set(`Enter valid ${this.getNbFieldLabel()}`);
      else this.nbError.set('');
    }
  }

  // Form validity check
  isPaymentFormValid(): boolean {
    const m = this.selectedPaymentMethod();
    if (m === 'UPI') {
      if (this.showUpiQr() && this.upiTimeLeft() > 0) return true;
      if (this.upiId().trim().length > 0 && !this.upiIdError()) return true;
      return false;
    }
    if (m === 'CARD') return this.cardNumber().replace(/\s/g, '').length >= 13 && !this.cardNumberError() && this.cardExpiry().length === 5 && !this.cardExpiryError() && this.cardCvv().length >= 3 && !this.cardCvvError() && this.cardName().trim().length >= 3;
    if (m === 'NET_BANKING') return !!this.selectedBank() && this.nbDetail().trim().length >= 3 && !this.nbError();
    if (m === 'CASH') {
      const fN = this.codFirstName().trim();
      const lN = this.codLastName().trim();
      if (fN.length < 2 || lN.length < 2 || fN.toLowerCase() === lN.toLowerCase()) return false;
      if (this.codPhone().length !== 10 || this.codPhoneError()) return false;
      if (this.codAddress1().trim().length < 10) return false;
      if (this.codPincode().length !== 6 || this.codPincodeError()) return false;
      if (this.codDistrict().trim().length < 2) return false;
      return true;
    }
    return false;
  }

  selectBank(id: string) {
    this.selectedBank.set(id);
    this.nbDetail.set('');
    this.nbError.set('');
  }

  getBankName(): string {
    const b = this.banks.find(x => x.id === this.selectedBank());
    return b ? b.name : 'Bank';
  }

  getNbFieldLabel(): string {
    const id = this.selectedBank();
    if (id === 'SBI' || id === 'BOB' || id === 'PNB') return 'User ID';
    if (id === 'HDFC' || id === 'ICICI') return 'Customer ID';
    if (id === 'KOTAK' || id === 'AXIS') return 'CRN / Customer ID';
    return 'Registered Mobile No. or User ID';
  }

  processPayment(): void {
    const bookingId = this.confirmedBookingId();
    if (!bookingId) return;

    // Validate payment form
    const m = this.selectedPaymentMethod();
    if (m === 'UPI' && this.showUpiQr() && this.upiTimeLeft() <= 0) {
      this.paymentFormError.set('QR code expired. Please generate a new one.');
      return;
    }
    if (m === 'NET_BANKING') {
      if (!this.selectedBank()) {
        this.nbError.set('Please select a bank'); return;
      }
      const bId = this.selectedBank();
      const det = this.nbDetail().trim();

      if (bId === 'HDFC' || bId === 'ICICI') {
        if (!/^\d{8,9}$/.test(det)) {
          this.nbError.set('Customer ID must be 8 or 9 digits only.');
          return;
        }
      } else if (bId === 'KOTAK' || bId === 'AXIS') {
        if (!/^\d{9}$/.test(det)) {
          this.nbError.set('CRN/Customer ID must be exactly 9 digits.');
          return;
        }
      } else if (bId === 'SBI' || bId === 'BOB' || bId === 'PNB') {
        if (!/^[a-zA-Z0-9]{6,20}$/.test(det)) {
          this.nbError.set('User ID must be 6-20 alphanumeric characters.');
          return;
        }
      } else {
        if (det.length < 3) {
          this.nbError.set(`Please enter a valid ${this.getNbFieldLabel()}`);
          return;
        }
      }
    }
    if (!this.isPaymentFormValid()) {
      if (m === 'CASH') {
        const errorText = 'Please fill all required COD details correctly. First/Last name cannot be identical and Address Line 1 is mandatory.';
        this.paymentFormError.set(errorText);
        this.toast.show(errorText, 'error');
      } else {
        this.paymentFormError.set('Please fill all required fields correctly.');
      }
      return;
    }

    this.paymentFormError.set('');
    this.paymentProcessing.set(true);

    const executePayment = () => {
      const paymentRequest: PaymentRequest = {
        bookingId,
        farmerId: this.auth.user()!.id,
        amount: this.confirmedBookingTotalCost() || this.totalCost(),
        platformFee: this.platformFee(),
        paymentMethod: this.selectedPaymentMethod()
      };

      this.api.createPayment(paymentRequest).subscribe((payment: any) => {
        this.paymentProcessing.set(false);
        this.simulatingBankRedirect.set(false);
        this.clearUpiTimer();
        if (!payment || payment.__apiError) {
          // If API fails (e.g. simulation mode), simulate successful payment locally
          this.mockData.addPayment({
            bookingId: paymentRequest.bookingId,
            farmerId: paymentRequest.farmerId,
            ownerId: this.equipment()!.ownerId,
            amount: paymentRequest.amount,
            platformFee: paymentRequest.platformFee,
            ownerAmount: paymentRequest.amount - paymentRequest.platformFee,
            paymentMethod: paymentRequest.paymentMethod,
            status: 'SUCCESS'
          });

          this.toast.show('Payment processed in Simulation Mode', 'info');

          this.notif.createNotification({
            userId: this.equipment()!.ownerId,
            type: 'SYSTEM',
            title: '🔔 New Booking Request',
            message: `${this.auth.user()!.fullName} wants to book "${this.equipment()!.name}" from ${this.formatDateTime(this.startDateTime())} to ${this.formatDateTime(this.endDateTime())}. Please review and confirm or reject.`,
            actionUrl: `/owner`,
            actionQueryParams: { tab: 'bookings' }
          });
          this.stats.incrementRental();
          this.currentStep.set(4);
          return;
        }

        // Notify the owner
        this.notif.createNotification({
          userId: this.equipment()!.ownerId,
          type: 'SYSTEM',
          title: '🔔 New Booking Request',
          message: `${this.auth.user()!.fullName} wants to book "${this.equipment()!.name}" from ${this.formatDateTime(this.startDateTime())} to ${this.formatDateTime(this.endDateTime())}. Please review and confirm or reject.`,
          actionUrl: `/owner`,
          actionQueryParams: { tab: 'bookings' }
        });

        // Successfully paid/confirmed — increment the global rentals metric!
        this.stats.incrementRental();

        this.currentStep.set(4);
        this.toast.show('Payment successful! Booking request sent to owner for approval.', 'success');
      });
    };

    if (m === 'NET_BANKING') {
      this.simulatingBankRedirect.set(true);
      setTimeout(executePayment, 2500);
    } else {
      setTimeout(executePayment, 1500);
    }
  }

  getPaymentMethodName(id: string): string {
    return this.paymentMethods.find(m => m.id === id)?.name || id;
  }

  confirmBooking(): void { /* legacy */ }

  formatDateTime(str: string): string {
    if (!str) return '';
    return new Date(str).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
  }

  private toLocalDateTimeString(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
}
