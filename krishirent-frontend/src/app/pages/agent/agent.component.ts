import { Component, signal, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { MockDataService } from '../../services/mock-data.service';
import { ConfirmService } from '../../services/confirm.service';
import { PlatformStatsService } from '../../services/platform-stats.service';
import { NotificationService } from '../../services/notification.service';
import { SubscriptionService } from '../../services/subscription.service';
import { Equipment, Booking, Payment, EQUIPMENT_TYPES, DISTRICTS, CATEGORY_IMAGES, OWNER_PLANS } from '../../models/equipment.model';

@Component({
  selector: 'app-agent',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="dashboard-page">
      <div class="dashboard-container">
        <!-- Header -->
        <div class="breadcrumb" style="margin-bottom: 24px;">
          <a routerLink="/equipment" style="color: var(--primary); font-weight: 500; font-size: 14px; text-decoration: none; cursor: pointer;">← Back to Equipment</a>
        </div>
        <div class="dash-header">
          <div class="header-content">
            <h1 class="dash-title">Owner Dashboard</h1>
            <p class="dash-subtitle">Track your equipment fleet, manage bookings, and view earnings.</p>
          </div>
          <button class="btn btn-primary" [disabled]="!bankCompleted()" [title]="!bankCompleted() ? 'Complete bank details first' : ''" (click)="openAddModal()">+ Add Equipment</button>
        </div>

        @if (!bankCompleted()) {
          <!-- Bank Warning Banner -->
          <div class="bank-warning">
            <div class="bw-left">
              <div class="bw-badge">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4m0 4h.01"></path></svg>
              </div>
              <div class="bw-text">
                <div class="bw-title">Complete Your Bank Details</div>
                <div class="bw-desc">Payouts from equipment rentals require verified banking information. Add your details to start listing.</div>
              </div>
            </div>
            <button class="bw-btn" (click)="openBankModal()">🏦 Add Bank Details →</button>
          </div>
        }

        <!-- Tab Navigation -->
        <div class="tab-nav">
          @for (tab of tabs; track tab.key) {
            <button class="tab-btn" [class.active]="activeTab() === tab.key" (click)="setTab(tab.key)">
              <span class="tab-icon">{{ tab.icon }}</span>
              <span>{{ tab.label }}</span>
              @if (tab.key === 'bookings' && pendingBookings().length > 0) {
                <span class="tab-badge">{{ pendingBookings().length }}</span>
              }
            </button>
          }
        </div>

        <!-- Overview Tab -->
        @if (activeTab() === 'overview') {
          <div class="stats-row">
            <div class="stat-card">
              <div class="stat-icon purple">🚜</div>
              <div class="stat-content">
                <span class="stat-value">{{ myEquipment().length }}</span>
                <span class="stat-label">Total Equipment</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon amber">📋</div>
              <div class="stat-content">
                <span class="stat-value">{{ activeRequests().length }}</span>
                <span class="stat-label">Active Requests</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon green">💸</div>
              <div class="stat-content">
                <span class="stat-value">₹{{ totalEarnings() | number }}</span>
                <span class="stat-label">Total Earnings</span>
              </div>
            </div>
          </div>

          @if (pendingBookings().length > 0) {
            <div class="pending-banner">
              <div class="pending-banner-content">
                <span class="pending-banner-icon">🔔</span>
                <div class="pending-banner-text">
                  <strong>{{ pendingBookings().length }} new booking request{{ pendingBookings().length > 1 ? 's' : '' }}</strong>
                  <span>Farmers are waiting for your response. Review and confirm or reject.</span>
                </div>
              </div>
              <button class="btn btn-primary pending-banner-btn" (click)="setTab('bookings')">Review Now →</button>
            </div>
          }

          <div class="dash-section">
            <div class="section-header">
              <h2>Recent Booking Requests</h2>
              <button class="link-btn" (click)="setTab('bookings')">View All</button>
            </div>
            <div class="table-card">
              <table class="dash-table">
                <thead>
                  <tr>
                    <th>Farmer</th>
                    <th>Equipment</th>
                    <th>Start & End Date</th>
                    <th>Earnings</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (b of recentBookings(); track b.id) {
                    <tr>
                      <td class="font-medium">{{ b.farmerName }}</td>
                      <td>{{ b.equipmentName }}</td>
                      <td>{{ ($any(b).startDateTime || b.startTime || b.createdAt) | date:'shortDate' }} - {{ ($any(b).endDateTime || b.endTime || b.createdAt) | date:'shortDate' }}</td>
                      <td class="font-medium">₹{{ (b.totalCost - b.platformFee) | number }}</td>
                      <td>
                        <span class="status-pill" [class]="b.status.toLowerCase()">{{ b.status }}</span>
                      </td>
                    </tr>
                  }
                  @if (recentBookings().length === 0) {
                    <tr><td colspan="5" class="text-center text-muted py-8">No recent bookings found.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- Fleet Tab -->
        @if (activeTab() === 'fleet') {
          <div class="fleet-grid">
            @for (eq of myEquipment(); track eq.id) {
              <div class="eq-card">
                <div class="eq-image-box" [style.background]="getCategoryGradient(eq.type)">
                    <img [src]="getImage(eq)" alt="Preview" style="width: 100%; height: 100%; object-fit: cover; border-radius: 12px 12px 0 0;" />
                  <span class="eq-type-pill" style="z-index: 2;">{{ eq.type }}</span>
                </div>
                <div class="eq-body">
                  <h3 class="eq-name">{{ eq.name }}</h3>
                  <div class="eq-meta">📍 {{ formatLocation(eq) }}</div>
                  <div class="eq-rate">₹{{ eq.hourlyRate }}/hr</div>
                  <div class="eq-status-row">
                    <span class="status-pill" [class.success]="eq.status === 'AVAILABLE'" [class.warning]="eq.status !== 'AVAILABLE'">
                      {{ eq.status }}
                    </span>
                    <div style="display: flex; gap: 8px;">
                      <button class="btn-sm btn-outline" (click)="editEquipment(eq)">Edit</button>
                      <button class="btn-sm btn-outline error" style="color: #ef4444; border-color: #fecaca;" (click)="deleteEquipment(eq)">Delete</button>
                    </div>
                  </div>
                  @if (eq.status === 'MAINTENANCE' && eq.maintenanceEndDate) {
                    <div style="font-size: 11px; color: #92400e; background: #fef3c7; padding: 6px 10px; border-radius: 6px; margin-top: 8px;">
                      Available from: {{ eq.maintenanceEndDate | date:'mediumDate' }}
                    </div>
                  }
                </div>
              </div>
            }
            @if (myEquipment().length === 0) {
              <div class="empty-state">
                <div class="empty-icon">🚜</div>
                <h3>No Equipment Listed</h3>
                <p>Start earning by adding equipment to your fleet.</p>
              </div>
            }
          </div>
        }

        <!-- Bookings Tab -->
        @if (activeTab() === 'bookings') {
          <div class="table-card">
            <table class="dash-table full-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Farmer</th>
                  <th>Equipment</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Duration</th>
                  <th>Owner Earnings</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (b of pagedBookings(); track b.id) {
                  <tr>
                    <td class="text-muted">#{{ b.id }}</td>
                    <td class="font-medium">{{ b.farmerName }}</td>
                    <td>{{ b.equipmentName }}</td>
                    <td>{{ $any(b).startDateTime || b.startTime | date:'short' }}</td>
                    <td>{{ $any(b).endDateTime || b.endTime | date:'short' }}</td>
                    <td>{{ b.totalHours }}h</td>
                    <td class="font-medium text-green-600">₹{{ (b.totalCost - b.platformFee) | number }}</td>
                    <td><span class="status-pill" [class]="b.status.toLowerCase()">{{ b.status }}</span></td>
                    <td>
                      @if (b.status.toUpperCase() === 'ACTIVE') {
                        <button class="link-btn" (click)="completeBooking(b.id)">Mark Done</button>
                      } @else if (b.status.toUpperCase() === 'PENDING') {
                        <button class="link-btn" style="color: green; margin-right: 8px;" (click)="confirmBooking(b)">Confirm</button>
                        <button class="link-btn error" (click)="cancelBooking(b)">Reject</button>
                      } @else if (b.status.toUpperCase() === 'CONFIRMED') {
                        <button class="link-btn error" (click)="cancelBooking(b)">Cancel</button>
                      } @else {
                        <span class="text-muted">-</span>
                      }
                    </td>
                  </tr>
                }
                @if (allBookings().length === 0) {
                  <tr><td colspan="9" class="text-center text-muted py-8">No bookings found.</td></tr>
                }
              </tbody>
            </table>
            <div style="padding: 16px 20px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; background: #fff;">
              <span class="text-muted" style="font-size: 13px; font-weight: 500;">Page {{ bookingPage() }} of {{ bookingTotalPages() }}</span>
              <div style="display: flex; gap: 8px;">
                <button [disabled]="bookingPage() === 1" (click)="bookingPage.set(bookingPage() - 1)" style="padding: 6px 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: #fff; cursor: pointer; font-size: 13px; font-weight: 600; color: var(--text-secondary);" [style.opacity]="bookingPage() === 1 ? '0.5' : '1'">Previous</button>
                <button [disabled]="bookingPage() >= bookingTotalPages()" (click)="bookingPage.set(bookingPage() + 1)" style="padding: 6px 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: #fff; cursor: pointer; font-size: 13px; font-weight: 600; color: var(--text-secondary);" [style.opacity]="bookingPage() >= bookingTotalPages() ? '0.5' : '1'">Next</button>
              </div>
            </div>
          </div>
        }

        <!-- Earnings Tab -->
        @if (activeTab() === 'earnings') {
          <div class="stats-row" style="margin-bottom: 24px;">
            <div class="stat-card highlight">
              <div class="stat-icon white">💸</div>
              <div class="stat-content">
                <span class="stat-value highlight-text">₹{{ totalEarnings() | number }}</span>
                <span class="stat-label highlight-text">Total Received</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon red">📉</div>
              <div class="stat-content">
                <span class="stat-value">₹{{ totalFeesPaid() | number }}</span>
                <span class="stat-label">Platform Fees Paid</span>
              </div>
            </div>
          </div>

          <div class="table-card">
            <table class="dash-table full-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Booking ID</th>
                  <th>Total Cost</th>
                  <th>Platform Fee</th>
                  <th>You Received</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                @for (p of pagedPayments(); track p.id) {
                  <tr>
                    <td class="text-muted">#{{ p.id }}</td>
                    <td>Booking #{{ p.bookingId }}</td>
                    <td>₹{{ p.amount | number }}</td>
                    <td class="text-error">-₹{{ p.platformFee | number }}</td>
                    <td class="font-medium">₹{{ p.ownerAmount | number }}</td>
                    <td>{{ p.createdAt | date:'shortDate' }}</td>
                  </tr>
                }
                @if (allPayments().length === 0) {
                  <tr><td colspan="6" class="text-center text-muted py-8">No payments yet.</td></tr>
                }
              </tbody>
            </table>
            <div style="padding: 16px 20px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; background: #fff;">
              <span class="text-muted" style="font-size: 13px; font-weight: 500;">Page {{ paymentPage() }} of {{ paymentTotalPages() }}</span>
              <div style="display: flex; gap: 8px;">
                <button [disabled]="paymentPage() === 1" (click)="paymentPage.set(paymentPage() - 1)" style="padding: 6px 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: #fff; cursor: pointer; font-size: 13px; font-weight: 600; color: var(--text-secondary);" [style.opacity]="paymentPage() === 1 ? '0.5' : '1'">Previous</button>
                <button [disabled]="paymentPage() >= paymentTotalPages()" (click)="paymentPage.set(paymentPage() + 1)" style="padding: 6px 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: #fff; cursor: pointer; font-size: 13px; font-weight: 600; color: var(--text-secondary);" [style.opacity]="paymentPage() >= paymentTotalPages() ? '0.5' : '1'">Next</button>
              </div>
            </div>
          </div>
        }

        <!-- My Plan Tab -->
        @if (activeTab() === 'plan') {
          <div class="plan-tab">
            <!-- Current Plan Banner -->
            <div class="current-plan-banner" [class.plan-pro]="currentPlan().id === 'PRO'" [class.plan-standard]="currentPlan().id === 'STANDARD'">
              <div class="cpb-info">
                <span class="cpb-label">Current Plan</span>
                <h2 class="cpb-name">{{ currentPlan().name }}</h2>
                <p class="cpb-desc">{{ currentPlan().description }}</p>
              </div>
              <div class="cpb-price">
                @if (currentPlan().price === 0) {
                  <span>Free</span>
                } @else {
                  <span>₹{{ currentPlan().price | number }}/mo</span>
                }
              </div>
            </div>

            <!-- Listing Usage -->
            <div class="usage-card">
              <div class="usage-header">
                <span class="usage-title">Listing Usage</span>
                <span class="usage-count">
                  {{ myEquipment().length }} / {{ currentPlan().maxListings === -1 ? '∞' : currentPlan().maxListings }}
                </span>
              </div>
              <div class="usage-bar-bg">
                <div class="usage-bar-fill"
                     [style.width.%]="currentPlan().maxListings === -1 ? 30 : Math.min(100, (myEquipment().length / currentPlan().maxListings) * 100)"
                     [class.usage-warn]="currentPlan().maxListings !== -1 && myEquipment().length >= currentPlan().maxListings"></div>
              </div>
              @if (!canAddMore()) {
                <p class="usage-warn-text">⚠️ You've reached your plan's listing limit. <a routerLink="/pricing">Upgrade your plan</a> to add more.</p>
              }
            </div>

            <!-- Plan Comparison -->
            <h3 class="plan-compare-title">Compare Plans</h3>
            <div class="plan-compare-grid">
              @for (plan of allPlans; track plan.id) {
                <div class="plan-compare-card" [class.plan-compare-active]="plan.id === currentPlan().id">
                  @if (plan.id === currentPlan().id) {
                    <div class="pcc-badge">Current</div>
                  }
                  <h4>{{ plan.name }}</h4>
                  <div class="pcc-price">
                    @if (plan.price === 0) { Free } @else { ₹{{ plan.price | number }}/mo }
                  </div>
                  <ul class="pcc-features">
                    <li>{{ plan.maxListings === -1 ? 'Unlimited' : plan.maxListings }} listing{{ plan.maxListings !== 1 ? 's' : '' }}</li>
                    <li [class.pcc-dim]="!plan.priorityListing">{{ plan.priorityListing ? '✓' : '✕' }} Priority listing</li>
                    <li [class.pcc-dim]="!plan.verifiedBadge">{{ plan.verifiedBadge ? '✓' : '✕' }} Verified badge</li>
                  </ul>
                </div>
              }
            </div>
            <div style="text-align: center; margin-top: 24px;">
              <a routerLink="/pricing" class="btn btn-outline" style="font-weight: 700;">View Full Pricing Page →</a>
            </div>
          </div>
        }
      </div>
    </div>

    <!-- Equipment Modal -->
    @if (showEqModal()) {
      <div class="modal-overlay" (click)="closeEqModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editingEq() ? 'Edit Equipment' : 'Add New Equipment' }}</h3>
            <button class="close-btn" (click)="closeEqModal()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group mb-4">
              <label>Equipment Name</label>
              <input type="text" class="form-input" [(ngModel)]="eqForm.name" placeholder="E.g. Mahindra Tractor 575 DI">
            </div>

            <div class="form-row mb-4">
              <div class="form-group">
                <label>Type</label>
                <select class="form-input" [(ngModel)]="eqForm.type">
                  <option value="">Select Type</option>
                  @for (t of eqTypes; track t.value) {
                    <option [value]="t.value">{{ t.label }}</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label>Hourly Rate (₹)</label>
                <input type="number" class="form-input" [(ngModel)]="eqForm.hourlyRate">
              </div>
            </div>

            <div class="form-row mb-4">
              <div class="form-group">
                <label>District</label>
                <select class="form-input" [(ngModel)]="eqForm.district" (ngModelChange)="onDistrictChange()">
                  <option value="">Select District</option>
                  @for (d of districts; track d) {
                    <option [value]="d">{{ d }}</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label>Location (City/Area)</label>
                <select class="form-input" [(ngModel)]="eqForm.location" [disabled]="!eqForm.district">
                  <option value="">{{ eqForm.district ? 'Select Location' : 'Select district first' }}</option>
                  @for (c of citiesForDistrict(); track c) {
                    <option [value]="c">{{ c }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="form-group mb-4">
              <label>Description</label>
              <textarea class="form-input" rows="3" [(ngModel)]="eqForm.description"></textarea>
            </div>

            <div class="form-group mb-4">
              <label>Equipment Image</label>
              <div class="image-toggle">
                <button type="button" [class.active]="imageMethod() === 'url'" (click)="imageMethod.set('url')">Link URL</button>
                <button type="button" [class.active]="imageMethod() === 'upload'" (click)="imageMethod.set('upload')">Upload File</button>
              </div>

              @if (imageMethod() === 'url') {
                <input type="text" class="form-input" [(ngModel)]="eqForm.imageUrl" placeholder="e.g. https://example.com/tractor.jpg">
              } @else {
                <div class="file-upload">
                  <input type="file" (change)="onFileSelected($event)" accept="image/png, image/jpeg, image/jpg, image/webp" class="form-input">
                  @if (eqForm.imageUrl && eqForm.imageUrl.startsWith('data:')) {
                    <div class="preview-mini">
                      <img [src]="eqForm.imageUrl" alt="Preview">
                    </div>
                  } @else {
                    <p class="text-xs text-muted" style="margin-top: 8px; font-size: 12px;">Choose a clear photo from your device</p>
                  }
                </div>
              }
            </div>

            <div class="form-group">
              <label>Status</label>
              <select class="form-input" [(ngModel)]="eqForm.status">
                <option value="AVAILABLE">Available</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="RENTED" disabled>Rented (Auto-set)</option>
              </select>
            </div>

            @if (eqForm.status === 'MAINTENANCE') {
              <div class="form-group">
                <label>Available From (Expected) <span style="color: #ef4444;">*</span></label>
                <input type="datetime-local" class="form-input" [(ngModel)]="eqForm.maintenanceEndDate"
                       [min]="getMinMaintenanceDate()" required />
                <p style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">This date will be shown to farmers so they know when the equipment will be available again.</p>
              </div>
            }
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="closeEqModal()">Cancel</button>
            <button class="btn btn-primary" (click)="saveEquipment()">{{ editingEq() ? 'Save Changes' : 'Add Listing' }}</button>
          </div>
        </div>
      </div>
    }

    @if (showBankModal()) {
      <div class="modal-overlay">
        <div class="modal-box bank-modal">
          <div class="bm-header">
            <div class="bm-badge">Step 2 of 2</div>
            <div class="bm-icon">🏦</div>
            <h2>Add Bank Details</h2>
            <p>Add your banking info to receive payments. Secure and encrypted.</p>
            <div class="bm-progress-bg">
              <div class="bm-progress-fill" [style.width.%]="getBankProgress()"></div>
            </div>
          </div>
          
          <div class="bm-body">
            <div class="bm-row">
              <div class="form-group">
                <label>Account Holder Name <span class="req">*</span></label>
                <input class="form-input" [class.bm-error]="bankErrors.holderName" [(ngModel)]="bankData.holderName" (blur)="validateBank('holderName')" placeholder="As per bank records">
                @if (bankErrors.holderName) { <div class="form-error">{{ bankErrors.holderName }}</div> }
              </div>
            </div>

            <div class="bm-row two-cols">
              <div class="form-group">
                <label>Bank Name <span class="req">*</span></label>
                <select class="form-select" [class.bm-error]="bankErrors.bankName" [(ngModel)]="bankData.bankName" (blur)="validateBank('bankName')">
                  <option value="" disabled selected>Select your bank</option>
                  @for (b of indianBanks; track b) {
                    <option [value]="b">{{ b }}</option>
                  }
                </select>
                @if (bankErrors.bankName) { <div class="form-error">{{ bankErrors.bankName }}</div> }
              </div>
              <div class="form-group">
                <label>Account Type <span class="req">*</span></label>
                <select class="form-select" [class.bm-error]="bankErrors.accountType" [(ngModel)]="bankData.accountType" (blur)="validateBank('accountType')">
                  <option value="" disabled selected>Select type</option>
                  <option value="Savings">Savings</option>
                  <option value="Current">Current</option>
                </select>
                @if (bankErrors.accountType) { <div class="form-error">{{ bankErrors.accountType }}</div> }
              </div>
            </div>

            <div class="bm-row two-cols">
              <div class="form-group">
                <label>Account Number <span class="req">*</span></label>
                <input type="password" class="form-input" [class.bm-error]="bankErrors.accountNo" [(ngModel)]="bankData.accountNo" (blur)="validateBank('accountNo')" placeholder="Enter A/C Number" maxlength="18">
                @if (bankErrors.accountNo) { <div class="form-error">{{ bankErrors.accountNo }}</div> }
              </div>
              <div class="form-group">
                <label>Confirm Account Number <span class="req">*</span></label>
                <input type="password" class="form-input" [class.bm-error]="bankErrors.confirmAccountNo" [(ngModel)]="bankData.confirmAccountNo" (blur)="validateBank('confirmAccountNo')" placeholder="Re-enter A/C Number" maxlength="18">
                @if (bankErrors.confirmAccountNo) { <div class="form-error">{{ bankErrors.confirmAccountNo }}</div> }
              </div>
            </div>

            <div class="bm-row two-cols">
              <div class="form-group">
                <label>IFSC Code <span class="req">*</span></label>
                <input type="text" class="form-input" style="text-transform: uppercase;" [class.bm-error]="bankErrors.ifsc" [(ngModel)]="bankData.ifsc" (blur)="validateBank('ifsc')" placeholder="e.g. SBIN0001234" maxlength="11">
                @if (bankErrors.ifsc) { <div class="form-error">{{ bankErrors.ifsc }}</div> }
              </div>
              <div class="form-group">
                <label>Branch Name <span class="req">*</span></label>
                <input type="text" class="form-input" [class.bm-error]="bankErrors.branch" [(ngModel)]="bankData.branch" (blur)="validateBank('branch')" placeholder="Branch location" maxlength="60">
                @if (bankErrors.branch) { <div class="form-error">{{ bankErrors.branch }}</div> }
              </div>
            </div>

            <div class="bm-row">
              <div class="form-group">
                <label>UPI ID (Optional)</label>
                <input type="text" class="form-input" [class.bm-error]="bankErrors.upiId" [(ngModel)]="bankData.upiId" (blur)="validateBank('upiId')" placeholder="yourname@upi">
                @if (bankErrors.upiId) { <div class="form-error">{{ bankErrors.upiId }}</div> }
              </div>
            </div>
            
            <div class="bm-security">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              <span>Your bank details are encrypted with AES-256 and stored securely.</span>
            </div>
          </div>
          
          <div class="bm-footer">
            <button class="bm-skip-btn" [disabled]="bankSaving()" (click)="skipBankModal()">Skip for now</button>
            <button class="bm-submit-btn" [disabled]="bankSaving()" (click)="submitBank()">
              @if (bankSaving()) {
                <span class="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full mr-2" style="animation: spin 0.6s linear infinite;"></span>
                Saving...
              } @else {
                Save & Continue →
              }
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .dashboard-page {
      min-height: 100vh;
      background: var(--bg-secondary);
      padding: 32px 24px;
    }
    .dashboard-container {
      max-width: 1100px;
      margin: 0 auto;
    }

    /* Header */
    .dash-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 28px;
    }
    .dash-title { font-size: 28px; font-weight: 800; color: var(--text-primary); margin-bottom: 6px; }
    .dash-subtitle { font-size: 15px; color: var(--text-secondary); }

    /* Tab Navigation */
    .tab-nav {
      display: flex;
      gap: 4px;
      background: #fff;
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 6px;
      margin-bottom: 28px;
      overflow-x: auto;
    }
    .tab-btn {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 20px;
      border: none; background: transparent;
      color: var(--text-secondary);
      font-size: 14px; font-weight: 600;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    .tab-btn:hover { background: var(--bg-secondary); color: var(--text-primary); }
    .tab-btn.active { background: var(--primary); color: #fff; }
    .tab-icon { font-size: 16px; }

    /* Stats */
    .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 32px; }
    .stat-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 24px; display: flex; align-items: center; gap: 20px; box-shadow: var(--shadow-sm); }
    .stat-card.highlight { background: var(--primary-light); }
    .stat-icon { width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 26px; }
    .stat-icon.purple { background: #f3e8ff; }
    .stat-icon.amber { background: var(--primary-light); }
    .stat-icon.green { background: #dcfce7; }
    .stat-icon.red { background: #fee2e2; }
    .stat-icon.white { background: #fff; }
    .stat-content { display: flex; flex-direction: column; gap: 4px; }
    .stat-value { font-size: 26px; font-weight: 800; color: var(--text-primary); line-height: 1; }
    .stat-label { font-size: 13px; color: var(--text-muted); font-weight: 500; }
    .highlight-text { color: var(--primary-dark) !important; }

    /* Section */
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .section-header h2 { font-size: 18px; font-weight: 700; color: var(--text-primary); margin: 0; }
    .link-btn { background: none; border: none; font-size: 14px; font-weight: 600; color: var(--primary); cursor: pointer; }
    .link-btn:hover { color: var(--primary-dark); text-decoration: underline; }
    .link-btn.error { color: #dc2626; } .link-btn.error:hover { color: #991b1b; }

    /* Tables */
    .table-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm); }
    .dash-table { width: 100%; border-collapse: collapse; text-align: left; }
    .dash-table th { background: var(--bg-secondary); padding: 14px 20px; font-size: 13px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid var(--border); }
    .dash-table td { padding: 16px 20px; border-bottom: 1px solid var(--border); font-size: 14px; color: var(--text-secondary); }
    .dash-table tr:last-child td { border-bottom: none; }
    .dash-table tr:hover td { background: var(--bg-secondary); }
    .font-medium { font-weight: 600; color: var(--text-primary) !important; }
    .text-center { text-align: center; }
    .text-muted { color: var(--text-muted); }
    .text-error { color: #dc2626; }
    .text-green-600 { color: #16a34a !important; }
    .py-8 { padding-top: 32px !important; padding-bottom: 32px !important; }

    .status-pill { padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; background: var(--bg-secondary); color: var(--text-muted); }
    .status-pill.confirmed { background: var(--primary-light); color: var(--primary-dark); }
    .status-pill.active { background: #dbeafe; color: #1e40af; }
    .status-pill.completed { background: #dcfce7; color: #166534; }
    .status-pill.cancelled { background: #fee2e2; color: #991b1b; }
    .status-pill.pending { background: #fef9c3; color: #854d0e; }
    .status-pill.success { background: #dcfce7; color: #166534; }
    .status-pill.warning { background: #fef9c3; color: #854d0e; }

    /* Fleet Cards */
    .fleet-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
    .eq-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; }
    .eq-image-box { height: 150px; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; }
    .eq-icon { font-size: 56px; }
    .eq-type-pill { position: absolute; top: 12px; left: 12px; background: rgba(0,0,0,0.6); color: #fff; font-size: 10px; padding: 4px 10px; border-radius: 20px; font-weight: 700; text-transform: uppercase; }
    .eq-body { padding: 18px; display: flex; flex-direction: column; flex: 1; }
    .eq-name { font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
    .eq-meta { font-size: 13px; color: var(--text-secondary); margin-bottom: 12px; }
    .eq-rate { font-size: 16px; font-weight: 700; color: var(--primary-dark); margin-bottom: 16px; }
    .eq-status-row { display: flex; justify-content: space-between; align-items: center; margin-top: auto; }
    .btn-sm.btn-outline { padding: 6px 12px; font-size: 13px; background: transparent; border: 1.5px solid var(--border); border-radius: var(--radius-sm); color: var(--text-primary); cursor: pointer; }
    .btn-sm.btn-outline:hover { background: var(--bg-secondary); }

    /* Empty state */
    .empty-state { text-align: center; padding: 60px 20px; grid-column: 1 / -1; }
    .empty-icon { font-size: 48px; margin-bottom: 16px; }
    .empty-state h3 { font-size: 18px; color: var(--text-primary); margin-bottom: 8px; }
    .empty-state p { font-size: 14px; color: var(--text-muted); }

    /* Modals */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
    .modal-card { background: #fff; width: 100%; max-width: 560px; border-radius: var(--radius-xl); overflow: hidden; box-shadow: var(--shadow-2xl); }
    .modal-header { padding: 24px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
    .modal-header h3 { font-size: 18px; font-weight: 700; margin: 0; color: var(--text-primary); }
    .close-btn { background: none; border: none; font-size: 20px; color: var(--text-muted); cursor: pointer; }
    .modal-body { padding: 24px; max-height: 70vh; overflow-y: auto; }
    .modal-footer { padding: 24px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 12px; background: var(--bg-secondary); }

    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
    .form-input { width: 100%; padding: 12px; border: 1.5px solid var(--border); border-radius: var(--radius-sm); font-size: 14px; outline: none; background: #fff; }
    .form-input:focus { border-color: var(--primary); }
    .mb-4 { margin-bottom: 16px; }

    .image-toggle { display: flex; gap: 8px; margin-bottom: 10px; }
    .image-toggle button { flex: 1; padding: 8px; border: 1.5px solid var(--border); border-radius: var(--radius-sm); background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; color: var(--text-secondary); transition: all 0.2s; }
    .image-toggle button.active { background: var(--primary); border-color: var(--primary); color: #fff; }
    
    .file-upload { border: 1.5px dashed var(--border); padding: 15px; border-radius: var(--radius-md); text-align: center; background: #fafafa; }
    .preview-mini { margin-top: 10px; height: 80px; width: 120px; margin: 10px auto 0; border-radius: var(--radius-sm); overflow: hidden; border: 1px solid var(--border); }
    .preview-mini img { width: 100%; height: 100%; object-fit: cover; }

    @media (max-width: 768px) {
      .dashboard-page { padding: 16px; }
      .dash-header { flex-direction: column; align-items: flex-start; gap: 16px; }
      .stats-row { grid-template-columns: 1fr; gap: 12px; }
      .form-row { grid-template-columns: 1fr; }
      .table-card { overflow-x: auto; }
      .fleet-grid { grid-template-columns: 1fr; }
      .tab-nav { gap: 2px; padding: 4px; }
      .tab-btn { padding: 8px 14px; font-size: 13px; }
    }

    .tab-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      border-radius: 10px;
      background: #ef4444;
      color: #fff;
      font-size: 11px;
      font-weight: 800;
      line-height: 1;
      animation: badge-pulse 2s ease-in-out infinite;
    }
    @keyframes badge-pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.15); }
    }
    .tab-btn.active .tab-badge {
      background: #fff;
      color: var(--primary-dark);
    }

    .pending-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      background: linear-gradient(135deg, #fef3c7, #fde68a);
      border: 1.5px solid #fbbf24;
      border-radius: var(--radius-lg);
      padding: 20px 24px;
      margin-bottom: 28px;
      animation: banner-slide 0.4s ease-out;
    }
    @keyframes banner-slide {
      from { opacity: 0; transform: translateY(-12px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .pending-banner-content {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .pending-banner-icon {
      font-size: 32px;
      animation: bell-ring 1s ease-in-out infinite;
    }
    @keyframes bell-ring {
      0%, 100% { transform: rotate(0deg); }
      10% { transform: rotate(12deg); }
      20% { transform: rotate(-12deg); }
      30% { transform: rotate(8deg); }
      40% { transform: rotate(-8deg); }
      50% { transform: rotate(0deg); }
    }
    .pending-banner-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .pending-banner-text strong {
      font-size: 15px;
      color: #78350f;
    }
    .pending-banner-text span {
      font-size: 13px;
      color: #92400e;
    }
    .pending-banner-btn {
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* Bank Warning Banner */
    .bank-warning {
      display: flex; align-items: center; justify-content: space-between; gap: 20px;
      padding: 16px; margin-bottom: 24px; border-radius: var(--radius-lg);
      background: linear-gradient(135deg, #FFFBEB, #FEF3C7);
      border: 1.5px solid #FBBF24; box-shadow: 0 0 0 rgba(251, 191, 36, 0);
      animation: bwPulse 3s infinite;
    }
    @keyframes bwPulse {
      0%, 100% { box-shadow: 0 0 0 0px rgba(251, 191, 36, 0.4); }
      50% { box-shadow: 0 0 0 6px rgba(251, 191, 36, 0); }
    }
    .bw-left { display: flex; align-items: center; gap: 16px; }
    .bw-badge {
      width: 40px; height: 40px; min-width: 40px; border-radius: 50%;
      background: #F59E0B; color: #fff; display: flex; align-items: center; justify-content: center;
    }
    .bw-title { font-size: 14px; font-weight: 700; color: #78350F; margin-bottom: 2px; }
    .bw-desc { font-size: 13px; color: #92400E; }
    .bw-btn {
      padding: 8px 16px; border: none; border-radius: var(--radius-full);
      background: linear-gradient(135deg, #D97706, #B45309); color: #fff;
      font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s;
      box-shadow: 0 2px 8px rgba(217, 119, 6, 0.3); white-space: nowrap;
    }
    .bw-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(217, 119, 6, 0.4); }

    /* Bank Modal */
    .bank-modal { max-width: 580px; max-height: 85vh; display: flex; flex-direction: column; overflow: hidden; animation: bmBounceIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
    .bm-header { padding: 32px 32px 24px; border-bottom: 1px solid var(--border); text-align: center; position: relative; }
    .bm-badge { display: inline-block; padding: 4px 12px; background: var(--bg-tertiary); color: var(--text-secondary); border-radius: 100px; font-size: 12px; font-weight: 600; margin-bottom: 16px; letter-spacing: 0.5px; }
    .bm-icon { font-size: 40px; line-height: 1; margin-bottom: 16px; }
    .bm-header h2 { font-size: 24px; font-weight: 800; color: var(--text-primary); margin-bottom: 8px; }
    .bm-header p { font-size: 14px; color: var(--text-secondary); margin: 0; }
    .bm-progress-bg { position: absolute; bottom: -1px; left: 0; right: 0; height: 3px; background: var(--border); }
    .bm-progress-fill { height: 100%; background: linear-gradient(90deg, var(--primary), #22c55e); transition: width 0.3s ease; }
    .bm-body { padding: 24px 32px; overflow-y: auto; display: flex; flex-direction: column; gap: 20px; }
    .bm-row { display: flex; flex-direction: column; gap: 20px; }
    .bm-row.two-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .req { color: #ef4444; }
    .form-input.bm-error, .form-select.bm-error { border-color: #ef4444; box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1); }
    .form-select {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748B'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
      background-position: right 12px center; background-repeat: no-repeat; background-size: 16px; padding-right: 36px;
    }
    .bm-security { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 16px; background: #f0fdf4; color: #15803d; border-radius: var(--radius-md); font-size: 13px; font-weight: 500; margin-top: 8px; }
    .bm-footer { padding: 20px 32px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; background: var(--bg-secondary); }
    .bm-skip-btn { background: none; border: none; font-size: 14px; font-weight: 600; color: var(--text-muted); cursor: pointer; transition: color 0.2s; }
    .bm-skip-btn:hover:not(:disabled) { color: var(--text-primary); }
    .bm-submit-btn { padding: 12px 28px; border: none; border-radius: var(--radius-full); background: linear-gradient(135deg, #16a34a, #15803d); color: #fff; font-size: 15px; font-weight: 600; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25); display: flex; align-items: center; }
    .bm-submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(22, 163, 74, 0.35); }
    .bm-submit-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; box-shadow: none; }

    @keyframes bmBounceIn {
      0% { opacity: 0; transform: scale(0.95) translateY(10px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }

    @media (max-width: 600px) {
      .bank-warning { flex-direction: column; align-items: stretch; }
      .bw-btn { align-self: center; width: 100%; }
      .bm-row.two-cols { grid-template-columns: 1fr; }
      .bm-header, .bm-body, .bm-footer { padding-left: 20px; padding-right: 20px; }
    }

    /* My Plan Tab */
    .plan-tab { }
    .current-plan-banner {
      display: flex; justify-content: space-between; align-items: center;
      background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
      border: 1.5px solid var(--border);
      border-radius: var(--radius-xl); padding: 32px; margin-bottom: 24px;
    }
    .current-plan-banner.plan-standard {
      background: linear-gradient(135deg, #FFFBEB, #FEF3C7);
      border-color: #FDE68A;
    }
    .current-plan-banner.plan-pro {
      background: linear-gradient(135deg, #1E293B, #334155);
      border-color: #475569; color: #fff;
    }
    .cpb-label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: var(--text-muted); }
    .plan-pro .cpb-label { color: rgba(255,255,255,0.5); }
    .cpb-name { font-size: 28px; font-weight: 800; margin: 8px 0; color: var(--text-primary); }
    .plan-pro .cpb-name { color: #fff; }
    .cpb-desc { font-size: 14px; color: var(--text-secondary); margin: 0; }
    .plan-pro .cpb-desc { color: rgba(255,255,255,0.6); }
    .cpb-price { font-size: 28px; font-weight: 800; color: var(--primary-dark); flex-shrink: 0; }
    .plan-pro .cpb-price { color: #FDE68A; }

    .usage-card {
      background: #fff; border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 24px; margin-bottom: 32px;
    }
    .usage-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .usage-title { font-size: 15px; font-weight: 700; color: var(--text-primary); }
    .usage-count { font-size: 15px; font-weight: 700; color: var(--primary-dark); }
    .usage-bar-bg { height: 8px; background: var(--bg-tertiary); border-radius: 4px; overflow: hidden; }
    .usage-bar-fill { height: 100%; background: var(--primary); border-radius: 4px; transition: width 0.4s ease; }
    .usage-bar-fill.usage-warn { background: #ef4444; }
    .usage-warn-text { font-size: 13px; color: #b91c1c; margin-top: 12px; }
    .usage-warn-text a { color: var(--primary); font-weight: 700; text-decoration: underline; }

    .plan-compare-title { font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 20px; }
    .plan-compare-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .plan-compare-card {
      background: #fff; border: 1.5px solid var(--border);
      border-radius: var(--radius-lg); padding: 24px; position: relative;
    }
    .plan-compare-card.plan-compare-active { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(245,158,11,0.12); }
    .pcc-badge {
      position: absolute; top: 12px; right: 12px;
      background: var(--primary); color: #fff;
      font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 20px;
    }
    .plan-compare-card h4 { font-size: 18px; font-weight: 800; margin-bottom: 8px; }
    .pcc-price { font-size: 20px; font-weight: 800; color: var(--primary-dark); margin-bottom: 16px; }
    .pcc-features { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 13px; color: var(--text-secondary); }
    .pcc-dim { color: var(--text-muted); }

    @media (max-width: 760px) {
      .plan-compare-grid { grid-template-columns: 1fr; }
      .current-plan-banner { flex-direction: column; align-items: flex-start; gap: 16px; }
    }
  `]
})
export class AgentComponent implements OnInit {
  auth = inject(AuthService);
  api = inject(ApiService);
  mockData = inject(MockDataService);
  toast = inject(ToastService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  confirmService = inject(ConfirmService);
  stats = inject(PlatformStatsService);
  notif = inject(NotificationService);
  subscriptionService = inject(SubscriptionService);

  Math = Math;
  allPlans = OWNER_PLANS;

  activeTab = signal('overview');

  currentPlan = computed(() => {
    const userId = this.auth.user()?.id;
    return userId ? this.subscriptionService.getPlan(userId) : OWNER_PLANS[0];
  });

  canAddMore = computed(() => {
    const userId = this.auth.user()?.id;
    if (!userId) return false;
    return this.subscriptionService.canAddEquipment(userId, this.myEquipment().length);
  });

  tabs = [
    { key: 'overview', icon: '📊', label: 'Overview' },
    { key: 'fleet', icon: '🚜', label: 'My Fleet' },
    { key: 'bookings', icon: '📋', label: 'Bookings' },
    { key: 'earnings', icon: '💸', label: 'Earnings' },
    { key: 'plan', icon: '⭐', label: 'My Plan' }
  ];

  allBookings = signal<Booking[]>([]);
  allPayments = signal<Payment[]>([]);
  myEquipment = signal<Equipment[]>([]);

  bookingPage = signal(1);
  paymentPage = signal(1);
  pageSize = 10;

  pagedBookings = computed(() => {
    const start = (this.bookingPage() - 1) * this.pageSize;
    return this.allBookings().slice(start, start + this.pageSize);
  });

  pagedPayments = computed(() => {
    const start = (this.paymentPage() - 1) * this.pageSize;
    return this.allPayments().slice(start, start + this.pageSize);
  });

  bookingTotalPages = computed(() => Math.ceil(this.allBookings().length / this.pageSize) || 1);
  paymentTotalPages = computed(() => Math.ceil(this.allPayments().length / this.pageSize) || 1);

  pendingBookings = computed(() => this.allBookings().filter(b => b.status === 'PENDING'));
  activeRequests = computed(() => this.allBookings().filter(b => b.status === 'PENDING' || b.status === 'CONFIRMED'));
  recentBookings = computed(() => this.allBookings().slice(0, 5));
  totalEarnings = computed(() => this.allPayments().reduce((sum, p) => sum + p.ownerAmount, 0));
  totalFeesPaid = computed(() => this.allPayments().reduce((sum, p) => sum + p.platformFee, 0));

  showEqModal = signal(false);
  editingEq = signal(false);
  imageMethod = signal<'url' | 'upload'>('url');
  eqForm: any = {};
  eqTypes = EQUIPMENT_TYPES;
  districts = DISTRICTS;

  showBankModal = signal(false);
  bankSaving = signal(false);
  bankCompleted = signal(false);

  bankData = {
    holderName: '', bankName: '', accountNo: '', confirmAccountNo: '',
    ifsc: '', accountType: '', branch: '', upiId: ''
  };

  bankErrors = {
    holderName: '', bankName: '', accountNo: '', confirmAccountNo: '',
    ifsc: '', accountType: '', branch: '', upiId: ''
  };

  indianBanks = [
    'SBI', 'PNB', 'BoB', 'Canara', 'Union', 'BoI', 'Indian Bank', 'Central Bank',
    'HDFC', 'ICICI', 'Axis', 'Kotak', 'IndusInd', 'Yes', 'IDBI', 'Bank of Maharashtra',
    'IOB', 'UCO', 'Punjab & Sind', 'Federal', 'South Indian', 'Other'
  ];

  districtCities: Record<string, string[]> = {
    'Mumbai': ['Andheri', 'Borivali', 'Dadar', 'Goregaon', 'Malad', 'Thane', 'Navi Mumbai', 'Panvel', 'Kalyan', 'Dombivli', 'Vashi', 'Airoli'],
    'Pune': ['Pune City', 'Pimpri-Chinchwad', 'Hinjewadi', 'Kothrud', 'Hadapsar', 'Wagholi', 'Chakan', 'Talegaon', 'Lonavala', 'Baramati', 'Indapur', 'Shirur'],
    'Nashik': ['Nashik City', 'Panchavati', 'Malegaon', 'Sinnar', 'Igatpuri', 'Trimbakeshwar', 'Ozar', 'Dindori', 'Niphad', 'Yeola', 'Manmad'],
    'Nagpur': ['Nagpur City', 'Hingna', 'Kamptee', 'Umred', 'Saoner', 'Katol', 'Narkhed', 'Ramtek', 'Parseoni', 'Bhiwapur'],
    'Aurangabad': ['Aurangabad City', 'Kannad', 'Paithan', 'Vaijapur', 'Gangapur', 'Phulambri', 'Sillod', 'Khuldabad'],
    'Solapur': ['Solapur City', 'Pandharpur', 'Akkalkot', 'Barshi', 'Mangalvedhe', 'Mohol', 'Madha', 'Karmala'],
    'Kolhapur': ['Kolhapur City', 'Ichalkaranji', 'Jaysingpur', 'Kagal', 'Hatkanangle', 'Radhanagari', 'Panhala', 'Shahuwadi', 'Gadhinglaj'],
    'Sangli': ['Sangli City', 'Miraj', 'Islampur', 'Tasgaon', 'Vita', 'Khanapur', 'Walwa', 'Jat', 'Atpadi'],
    'Satara': ['Satara City', 'Karad', 'Wai', 'Mahabaleshwar', 'Phaltan', 'Koregaon', 'Javali', 'Man', 'Khatav'],
    'Ratnagiri': ['Ratnagiri City', 'Chiplun', 'Dapoli', 'Guhagar', 'Khed', 'Lanja', 'Sangameshwar', 'Rajapur'],
    'Ahmednagar': ['Ahmednagar City', 'Kopargaon', 'Rahuri', 'Shrirampur', 'Sangamner', 'Nevasa', 'Shrigonda', 'Parner', 'Pathardi'],
    'Jalgaon': ['Jalgaon City', 'Bhusawal', 'Pachora', 'Chalisgaon', 'Amalner', 'Erandol', 'Chopda', 'Raver', 'Yawal'],
    'Dhule': ['Dhule City', 'Shirpur', 'Shindkheda', 'Sakri'],
    'Nanded': ['Nanded City', 'Mukhed', 'Deglur', 'Biloli', 'Hadgaon', 'Kinwat', 'Bhokar', 'Loha'],
    'Latur': ['Latur City', 'Udgir', 'Ausa', 'Nilanga', 'Ahmedpur', 'Chakur', 'Renapur', 'Shirur Anantpal'],
    'Osmanabad': ['Osmanabad City', 'Tuljapur', 'Omerga', 'Paranda', 'Bhum', 'Kalamb', 'Washi'],
    'Beed': ['Beed City', 'Ambajogai', 'Georai', 'Ashti', 'Patoda', 'Kaij', 'Manjlegaon', 'Parli'],
    'Parbhani': ['Parbhani City', 'Pathri', 'Manwath', 'Selu', 'Jintur', 'Gangakhed', 'Purna', 'Sonpeth'],
    'Hingoli': ['Hingoli City', 'Basmath', 'Kalamnuri', 'Aundha Nagnath', 'Sengaon'],
    'Washim': ['Washim City', 'Risod', 'Mangrulpir', 'Malegaon', 'Manora', 'Karanja'],
  };

  formatLocation(eq: Equipment): string {
    if (eq.location === eq.district) {
      const fallback = this.districtCities[eq.district]?.[0] || eq.district;
      return `${fallback}, ${eq.district}`;
    }
    return `${eq.location}, ${eq.district}`;
  }

  citiesForDistrict = signal<string[]>([]);

  ngOnInit() {
    // Check if owner has accepted the agreement
    const userId = this.auth.user()?.id;
    if (userId) {
      const agreed = localStorage.getItem(`kr_agreement_${userId}`);
      if (!agreed) {
        this.router.navigate(['/owner/agreement']);
        return;
      }
    }

    this.checkBankStatus();

    // Subscribe to query params to support continuous navigation
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        this.activeTab.set(params['tab']);
      } else {
        // If no tab is specified (e.g. they clicked the logo to go to /owner), default to overview
        this.activeTab.set('overview');
      }

      if (params['action'] === 'add') {
        this.router.navigate([], { queryParams: { tab: 'fleet' }, queryParamsHandling: 'replace' });
        setTimeout(() => this.openAddModal(), 300);
      }
    });

    this.loadData();
  }

  setTab(tab: string) {
    this.activeTab.set(tab);
    this.router.navigate([], { queryParams: { tab }, queryParamsHandling: 'merge' });
  }

  private loadData() {
    const userId = this.auth.user()?.id;
    if (!userId) return;

    this.api.getEquipmentByOwner(userId).subscribe((eq: Equipment[]) => {
      // Seamlessly merge real backend data with simulated session mock data
      const realEq = (eq && eq.length > 0) ? eq : [];
      const mockEq = this.mockData.getEquipment();

      // Combine and filter for this specific owner
      const combined = [...realEq, ...mockEq].filter((e: Equipment) => Number(e.ownerId) === Number(userId));

      // Deduplicate by name+createdAt to prevent default mock items from doubling up with seeded DB items
      const uniqueEq = Array.from(new Map(combined.map(item => [item.name + item.createdAt, item])).values());

      this.myEquipment.set(uniqueEq.reverse());

      // Fetch users and bookings sequentially so equipment array is ready
      this.api.getAllUsers().subscribe(users => {
        const allUsers = users?.length ? users : this.mockData.getUsers();

        this.api.getBookingsByOwner(userId).subscribe((b: Booking[]) => {
          let realBookings = b?.length ? b : [];
          let mockBookings = this.mockData.getBookings().filter(bx => this.myEquipment().some(e => e.id === bx.equipmentId));
          let combined = [...realBookings, ...mockBookings];
          let unique = Array.from(new Map(combined.map(item => [`${item.id}-${item.createdAt}`, item])).values());
          let rawBookings = unique.sort((x, y) => y.id - x.id);

          rawBookings = rawBookings.map(bx => {
            let fName = bx.farmerName;
            if (!fName && bx.farmerId) {
              const u = allUsers.find(user => user.id === bx.farmerId);
              fName = u ? (u.fullName || u.email || `Farmer #${bx.farmerId}`) : `Farmer #${bx.farmerId}`;
            }
            return { ...bx, farmerName: fName };
          });

          this.allBookings.set(rawBookings);
        });
      });
    });

    this.api.getPaymentsByOwner(userId).subscribe((p: Payment[]) => {
      let realPayments = p?.length ? p : [];
      let mockPayments = this.mockData.getPayments().filter((px: Payment) => Number(px.ownerId) === Number(userId));
      let combined = [...realPayments, ...mockPayments];
      let unique = Array.from(new Map(combined.map(item => [`${item.id}-${item.amount}`, item])).values());
      this.allPayments.set(unique.sort((a, b) => b.id - a.id));
    });
  }

  cancelBooking(b: Booking | any) {
    const id = b.id || b;
    this.confirmService.ask({
      title: 'Cancel Request',
      message: 'Are you sure you want to cancel this booking request?',
      confirmText: 'Cancel Request',
      type: 'danger',
      onConfirm: () => {
        this.api.cancelBooking(id).subscribe((res: any) => {
          if (!res || res.__apiError) {
            if ((this.mockData as any).updateBookingStatus) (this.mockData as any).updateBookingStatus(id, 'CANCELLED');
          }
          this.toast.show('Booking cancelled.', 'success');
          if (b.farmerId) {
            this.notif.createNotification({
              userId: b.farmerId,
              type: 'SYSTEM',
              title: '❌ Booking Rejected',
              message: `Your booking request for "${b.equipmentName || 'equipment'}" (Booking #${id}) was rejected by the owner. Your payment will be refunded.`,
              actionUrl: `/farmer`,
              actionQueryParams: { tab: 'bookings' }
            });
          }
          this.loadData();
        });
      }
    });
  }

  confirmBooking(b: Booking | any) {
    const id = b.id || b;
    this.confirmService.ask({
      title: 'Confirm Booking',
      message: 'Are you sure you want to confirm this booking?',
      confirmText: 'Confirm Booking',
      type: 'info',
      onConfirm: () => {
        this.api.updateBookingStatus(id, 'CONFIRMED').subscribe((res: any) => {
          if (!res || res.__apiError) {
            if ((this.mockData as any).updateBookingStatus) (this.mockData as any).updateBookingStatus(id, 'CONFIRMED');
          }
          this.toast.show('Booking confirmed!', 'success');
          if (b.farmerId) {
            this.notif.createNotification({
              userId: b.farmerId,
              type: 'SYSTEM',
              title: '✅ Booking Confirmed!',
              message: `Great news! Your booking for "${b.equipmentName || 'equipment'}" (Booking #${id}) has been confirmed by the owner. The equipment will be ready for you.`,
              actionUrl: `/farmer`,
              actionQueryParams: { tab: 'bookings' }
            });
          }
          this.loadData();
        });
      }
    });
  }

  completeBooking(id: number) {
    this.confirmService.ask({
      title: 'Complete Booking',
      message: 'Mark this booking as completed?',
      confirmText: 'Complete Booking',
      type: 'info',
      onConfirm: () => {
        this.api.completeBooking(id).subscribe((res: any) => {
          if (!res || res.__apiError) {
            if ((this.mockData as any).updateBookingStatus) (this.mockData as any).updateBookingStatus(id, 'COMPLETED');
          }
          this.toast.show('Booking completed!', 'success');
          this.loadData();
        });
      }
    });
  }

  deleteEquipment(eq: Equipment) {
    this.confirmService.ask({
      title: 'Delete Equipment',
      message: `Are you sure you want to delete ${eq.name}? This will remove it from search results.`,
      confirmText: 'Delete',
      type: 'danger',
      onConfirm: () => {
        this.api.deleteEquipment(eq.id).subscribe((res: any) => {
          let locallyDeleted = false;
          if (this.mockData.deleteEquipment) {
            locallyDeleted = this.mockData.deleteEquipment(eq.id);
          }

          if (res && res.__apiError) {
            if (locallyDeleted || (res.__errorMessage && res.__errorMessage.toLowerCase().includes('not found'))) {
              this.toast.show('Equipment deleted successfully.', 'success');
              this.loadData();
            } else {
              this.toast.show(res.__errorMessage || 'Cannot delete equipment with active bookings.', 'error');
            }
          } else {
            this.toast.show('Equipment deleted successfully.', 'success');
            this.loadData();
          }
        });
      }
    });
  }

  editEquipment(eq: Equipment) {
    this.editingEq.set(true);
    this.eqForm = { ...eq };
    this.citiesForDistrict.set(this.districtCities[eq.district] || []);
    this.showEqModal.set(true);
  }

  closeEqModal() {
    this.showEqModal.set(false);
  }

  getMinMaintenanceDate(): string {
    const now = new Date();
    return now.toISOString().slice(0, 16);
  }

  saveEquipment() {
    if (!this.eqForm.name || !this.eqForm.type || !this.eqForm.hourlyRate || !this.eqForm.location || !this.eqForm.district) {
      this.toast.show('Please fill all required fields', 'error');
      return;
    }

    if (this.eqForm.status === 'MAINTENANCE' && !this.eqForm.maintenanceEndDate) {
      this.toast.show('Please provide the expected available-from date for maintenance', 'error');
      return;
    }

    if (this.eqForm.status !== 'MAINTENANCE') {
      this.eqForm.maintenanceEndDate = null;
    }

    this.eqForm.ownerId = this.auth.user()!.id;
    this.eqForm.ownerName = this.auth.user()!.fullName;

    if (!this.eqForm.imageUrl || this.eqForm.imageUrl.trim() === '') {
      this.eqForm.imageUrl = CATEGORY_IMAGES[this.eqForm.type] || CATEGORY_IMAGES['DEFAULT'];
    }

    if (this.editingEq()) {
      this.api.updateEquipment(this.eqForm.id, this.eqForm).subscribe((res: any) => {
        // Always persist to mock so status changes propagate across all pages
        this.mockData.updateEquipment(this.eqForm.id, this.eqForm);
        this.toast.show('Equipment updated successfully.', 'success');
        this.closeEqModal();
        this.loadData();
      });
    } else {
      this.api.createEquipment(this.eqForm).subscribe((res: any) => {
        // If API is down or returned null, use mock persistence for the local session
        if (!res || (res as any).__apiError) {
          this.mockData.createEquipment(this.eqForm);
          this.toast.show('Equipment listed! (Simulation Mode)', 'success');
        } else {
          this.toast.show('Equipment listed successfully!', 'success');
        }

        // Always increment global stats for UI consistency
        this.stats.incrementEquipment();

        this.closeEqModal();
        this.loadData();
      });
    }
  }

  getTypeIcon(type: string): string {
    const i: any = { TRACTOR: '🚜', HARVESTER: '🌾', PUMP: '⛽', PLOUGH: '⚙️', SEEDER: '🌱', SPRAYER: '💦', THRESHER: '🏭', IRRIGATION: '💧' };
    return i[type] || '🚜';
  }
  getImage(eq: Equipment): string { return eq.imageUrl || CATEGORY_IMAGES[eq.type] || CATEGORY_IMAGES['DEFAULT']; }
  getCategoryGradient(type: string): string {
    const gradients: Record<string, string> = {
      TRACTOR: 'linear-gradient(135deg,#FEF3C7,#FDE68A)', HARVESTER: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
      PUMP: 'linear-gradient(135deg,#DBEAFE,#BFDBFE)', PLOUGH: 'linear-gradient(135deg,#E7E5E4,#D6D3D1)',
      SEEDER: 'linear-gradient(135deg,#D1FAE5,#A7F3D0)', SPRAYER: 'linear-gradient(135deg,#EDE9FE,#DDD6FE)',
      THRESHER: 'linear-gradient(135deg,#FCE7F3,#FBCFE8)', IRRIGATION: 'linear-gradient(135deg,#CFFAFE,#A5F3FC)',
    };
    return gradients[type] || 'linear-gradient(135deg,#F1F5F9,#E2E8F0)';
  }

  onDistrictChange() {
    // Reset location and update cities list when district changes
    this.eqForm.location = '';
    this.citiesForDistrict.set(this.districtCities[this.eqForm.district] || []);
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      this.toast.show('Only JPG, PNG and WebP images are allowed', 'error');
      event.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.toast.show('Image size should be less than 2MB', 'error');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        } else {
          if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        // Compress to tiny size to respect backend and localstorage constraints
        this.eqForm.imageUrl = canvas.toDataURL('image/jpeg', 0.6);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ==== Banking Methods ====
  checkBankStatus() {
    const userId = this.auth.user()?.id;
    if (userId) {
      const bData = localStorage.getItem(`kr_bank_${userId}`);
      if (bData) {
        this.bankCompleted.set(true);
      }
    }
  }

  openBankModal() {
    this.showBankModal.set(true);
  }

  skipBankModal() {
    this.showBankModal.set(false);
  }

  openAddModal() {
    if (!this.bankCompleted()) {
      this.toast.show('Please complete your bank details before listing equipment.', 'error');
      this.openBankModal();
      return;
    }
    if (!this.canAddMore()) {
      this.toast.show(`You've reached your ${this.currentPlan().name} plan limit (${this.currentPlan().maxListings} listings). Upgrade your plan to add more.`, 'error');
      this.router.navigate(['/pricing']);
      return;
    }
    this.editingEq.set(false);
    this.eqForm = { status: 'AVAILABLE' };
    this.citiesForDistrict.set([]);
    this.showEqModal.set(true);
  }

  validateBank(field: string): boolean {
    let valid = true;
    switch (field) {
      case 'holderName':
        if (!this.bankData.holderName) { this.bankErrors.holderName = 'Required'; valid = false; }
        else if (this.bankData.holderName.length < 3 || this.bankData.holderName.length > 60) { this.bankErrors.holderName = 'Must be 3-60 chars'; valid = false; }
        else if (!/^[a-zA-Z\s.'-]+$/.test(this.bankData.holderName)) { this.bankErrors.holderName = 'Only letters/spaces allowed'; valid = false; }
        else { this.bankErrors.holderName = ''; }
        break;
      case 'bankName':
        if (!this.bankData.bankName) { this.bankErrors.bankName = 'Required'; valid = false; }
        else { this.bankErrors.bankName = ''; }
        break;
      case 'accountNo':
        if (!this.bankData.accountNo) { this.bankErrors.accountNo = 'Required'; valid = false; }
        else if (!/^\d{9,18}$/.test(this.bankData.accountNo)) { this.bankErrors.accountNo = '9-18 digits required'; valid = false; }
        else { this.bankErrors.accountNo = ''; }
        if (this.bankData.confirmAccountNo) this.validateBank('confirmAccountNo');
        break;
      case 'confirmAccountNo':
        if (!this.bankData.confirmAccountNo) { this.bankErrors.confirmAccountNo = 'Required'; valid = false; }
        else if (this.bankData.confirmAccountNo !== this.bankData.accountNo) { this.bankErrors.confirmAccountNo = 'A/C Numbers mismatch'; valid = false; }
        else { this.bankErrors.confirmAccountNo = ''; }
        break;
      case 'ifsc':
        if (!this.bankData.ifsc) { this.bankErrors.ifsc = 'Required'; valid = false; }
        else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(this.bankData.ifsc.toUpperCase())) { this.bankErrors.ifsc = 'Invalid IFSC'; valid = false; }
        else { this.bankErrors.ifsc = ''; }
        break;
      case 'accountType':
        if (!this.bankData.accountType) { this.bankErrors.accountType = 'Required'; valid = false; }
        else { this.bankErrors.accountType = ''; }
        break;
      case 'branch':
        if (!this.bankData.branch) { this.bankErrors.branch = 'Required'; valid = false; }
        else if (this.bankData.branch.length < 3) { this.bankErrors.branch = 'Min 3 chars required'; valid = false; }
        else { this.bankErrors.branch = ''; }
        break;
      case 'upiId':
        if (this.bankData.upiId && !/^[a-zA-Z0-9._-]+@[a-zA-Z]{2,}$/.test(this.bankData.upiId)) {
          this.bankErrors.upiId = 'Invalid UPI ID'; valid = false;
        } else { this.bankErrors.upiId = ''; }
        break;
    }
    return valid;
  }

  getBankProgress(): number {
    const requiredFields = ['holderName', 'bankName', 'accountNo', 'confirmAccountNo', 'ifsc', 'accountType', 'branch'];
    let filled = 0;
    for (const f of requiredFields) {
      if ((this.bankData as any)[f] && !(this.bankErrors as any)[f]) filled++;
    }
    return Math.round((filled / 7) * 100);
  }

  submitBank() {
    ['holderName', 'bankName', 'accountNo', 'confirmAccountNo', 'ifsc', 'accountType', 'branch', 'upiId'].forEach(f => this.validateBank(f));
    const hasErrors = Object.values(this.bankErrors).some(e => e !== '');
    if (hasErrors) {
      this.toast.show('Please fix the errors before saving', 'error');
      return;
    }

    this.bankSaving.set(true);
    setTimeout(() => {
      const userId = this.auth.user()?.id;
      if (userId) {
        localStorage.setItem(`kr_bank_${userId}`, JSON.stringify(this.bankData));
      }
      this.bankSaving.set(false);
      this.bankCompleted.set(true);
      this.showBankModal.set(false);
      this.toast.show('Bank details saved successfully!', 'success');

      this.router.navigate([], { queryParams: { action: null }, queryParamsHandling: 'merge' });
    }, 1200);
  }
}
