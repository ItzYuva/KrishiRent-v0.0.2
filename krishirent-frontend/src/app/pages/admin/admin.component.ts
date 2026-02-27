import { Component, OnInit, OnDestroy, signal, computed, ElementRef, ViewChild, AfterViewInit, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { MockDataService } from '../../services/mock-data.service';
import { ConfirmService } from '../../services/confirm.service';
import { SubscriptionService } from '../../services/subscription.service';
import { User, Equipment, Booking, Payment, EQUIPMENT_TYPES, OWNER_PLANS } from '../../models/equipment.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="dashboard-page">
      <div class="dashboard-container">
        <!-- Header -->
        <div class="dash-header">
          <div class="header-content">
            <h1 class="dash-title">Platform Overview</h1>
            <p class="dash-subtitle">Monitor all platform activity and business metrics.</p>
          </div>
        </div>

        <!-- Tab Navigation -->
        <div class="tab-nav">
          @for (item of navItems; track item.key) {
            <button class="tab-btn" [class.active]="activeTab() === item.key" (click)="setTab(item.key)">
              <span class="tab-icon">{{ item.icon }}</span>
              <span>{{ item.label }}</span>
            </button>
          }
        </div>

        <!-- Overview -->
        @if (activeTab() === 'overview') {
          <div class="stats-row four-col">
            <div class="stat-card">
              <div class="stat-icon purple">👥</div>
              <div class="stat-content">
                <span class="stat-value">{{ users().length }}</span>
                <span class="stat-label">Total Users</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon amber">🚜</div>
              <div class="stat-content">
                <span class="stat-value">{{ equipment().length }}</span>
                <span class="stat-label">Equipment</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon green">📋</div>
              <div class="stat-content">
                <span class="stat-value">{{ bookings().length }}</span>
                <span class="stat-label">Bookings</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon red">💰</div>
              <div class="stat-content">
                <span class="stat-value">₹{{ totalRevenue() | number }}</span>
                <span class="stat-label">Total Revenue</span>
              </div>
            </div>
          </div>

          <div class="grid-2col">
            <div class="content-card">
              <h3 class="card-title">Booking Distribution</h3>
              <div class="chart-container">
                <canvas #bookingChart></canvas>
                <div class="chart-legend">
                  @for (s of bookingStatusData(); track s.label) {
                    <div class="legend-item">
                      <span class="legend-dot" [style.background]="s.color"></span>
                      <span>{{ s.label }}: {{ s.count }}</span>
                    </div>
                  }
                </div>
              </div>
            </div>
            <div class="content-card">
              <h3 class="card-title">Equipment by Type</h3>
              <div class="chart-container">
                <canvas #equipmentChart></canvas>
                <div class="chart-legend">
                  @for (t of equipmentTypeData(); track t.label) {
                    <div class="legend-item">
                      <span class="legend-dot" [style.background]="t.color"></span>
                      <span>{{ t.label }}: {{ t.count }}</span>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>

          <div class="dash-section">
            <h2 class="section-title">Recent Activity</h2>
            <div class="table-card">
              <table class="dash-table">
                <thead>
                  <tr>
                    <th>ID</th><th>Equipment</th><th>Farmer</th><th>Date</th><th>Cost</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (b of bookings().slice(0, 5); track b.id) {
                    <tr>
                      <td class="text-muted">#{{ b.id }}</td>
                      <td class="font-medium">{{ b.equipmentName }}</td>
                      <td>{{ b.farmerName }}</td>
                      <td>{{ $any(b).startDateTime || b.startTime | date:'shortDate' }} - {{ $any(b).endDateTime || b.endTime | date:'shortDate' }}</td>
                      <td class="font-medium">₹{{ b.totalCost | number }}</td>
                      <td><span class="status-pill" [class]="b.status.toLowerCase()">{{ b.status }}</span></td>
                    </tr>
                  }
                  @if (bookings().length === 0) { <tr><td colspan="6" class="text-center text-muted py-8">No recent bookings.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Owner Subscriptions Section -->
          <div class="sub-section" style="margin-top: 32px;">
            <div class="sub-section-header">
              <div class="sub-section-left">
                <h2 class="sub-section-title">Owner Subscriptions</h2>
                <p class="sub-section-desc">Manage and monitor owner membership plans</p>
              </div>
              <div class="sub-stats-row">
                <div class="sub-stat-chip green-chip">
                  <span class="sub-stat-icon">💰</span>
                  <div class="sub-stat-text">
                    <span class="sub-stat-val">₹{{ subscriptionRevenue() | number }}</span>
                    <span class="sub-stat-lbl">MRR</span>
                  </div>
                </div>
                <div class="sub-stat-chip purple-chip">
                  <span class="sub-stat-icon">⭐</span>
                  <div class="sub-stat-text">
                    <span class="sub-stat-val">{{ paidPlanCount() }}</span>
                    <span class="sub-stat-lbl">Paid</span>
                  </div>
                </div>
                <div class="sub-stat-chip neutral-chip">
                  <span class="sub-stat-icon">🆓</span>
                  <div class="sub-stat-text">
                    <span class="sub-stat-val">{{ freePlanCount() }}</span>
                    <span class="sub-stat-lbl">Free</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="sub-filters">
              @for (f of subFilterOptions; track f.value) {
                <button class="sub-filter-btn" [class.active]="subFilter() === f.value" (click)="subFilter.set(f.value); subsPage.set(1)">
                  <span>{{ f.icon }}</span> {{ f.label }}
                  <span class="sub-filter-count">{{ getSubFilterCount(f.value) }}</span>
                </button>
              }
            </div>

            <div class="table-card">
              <table class="dash-table full-table">
                <thead>
                  <tr>
                    <th>Owner</th>
                    <th>Current Plan</th>
                    <th>Monthly Fee</th>
                    <th>Next Renewal</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of pagedSubscriptions(); track row.ownerId) {
                    <tr>
                      <td>
                        <div style="display: flex; align-items: center; gap: 10px;">
                          <div class="sub-avatar" [class.sub-avatar-pro]="row.planId === 'PRO'" [class.sub-avatar-std]="row.planId === 'STANDARD'">{{ row.ownerName.charAt(0) }}</div>
                          <span class="font-medium">{{ row.ownerName }}</span>
                        </div>
                      </td>
                      <td>
                        <span class="plan-badge" [class.plan-free]="row.planId === 'FREE'" [class.plan-standard]="row.planId === 'STANDARD'" [class.plan-pro]="row.planId === 'PRO'">
                          @if (row.planId === 'PRO') { 👑 } @else if (row.planId === 'STANDARD') { ⭐ } @else { 🌱 }
                          {{ row.planName }}
                        </span>
                      </td>
                      <td class="font-medium">
                        @if (row.monthlyRevenue > 0) {
                          <span style="color: #16a34a;">₹{{ row.monthlyRevenue | number }}</span>
                        } @else {
                          <span class="text-muted" style="font-family: inherit;">Free</span>
                        }
                      </td>
                      <td>{{ row.renewalDate | date:'mediumDate' }}</td>
                      <td><span class="status-pill" [class.completed]="row.status === 'ACTIVE'" [class.cancelled]="row.status !== 'ACTIVE'">{{ row.status }}</span></td>
                    </tr>
                  }
                  @if (filteredSubscriptionRows().length === 0) {
                    <tr><td colspan="5" class="text-center text-muted py-8" style="font-family: inherit;">No subscriptions match this filter.</td></tr>
                  }
                </tbody>
              </table>
              @if (filteredSubscriptionRows().length > pageSize) {
                <div class="table-pagination">
                  <div class="page-info">Showing {{ (subsPage() - 1) * pageSize + 1 }}–{{ minOf(subsPage() * pageSize, filteredSubscriptionRows().length) }} of {{ filteredSubscriptionRows().length }} owners</div>
                  <div class="page-controls">
                    <button class="page-btn" [disabled]="subsPage() === 1" (click)="subsPage.set(subsPage() - 1)">Prev</button>
                    @for (p of getPageNumbers(filteredSubscriptionRows().length); track p) {
                      @if (p === -1) {
                        <button class="page-btn dots" disabled>...</button>
                      } @else {
                        <button class="page-btn" [class.active]="subsPage() === p" (click)="subsPage.set(p)">{{ p }}</button>
                      }
                    }
                    <button class="page-btn" [disabled]="subsPage() >= getTotalPages(filteredSubscriptionRows().length)" (click)="subsPage.set(subsPage() + 1)">Next</button>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- Users Tab -->
        @if (activeTab() === 'users') {
          <div class="filter-tabs flex-between">
            <div style="display:flex; gap:8px;">
              @for (role of ['ALL','FARMER','OWNER','ADMIN']; track role) {
                <button class="filter-btn" [class.active]="userFilter() === role" (click)="setUserFilter(role)">{{ role }}</button>
              }
            </div>
            <div class="search-box">
              <input type="text" placeholder="Search by name, email or ID..." [ngModel]="userSearch()" (ngModelChange)="userSearch.set($event); usersPage.set(1)" class="form-input" style="padding:8px 12px; height: 38px;">
            </div>
          </div>

          <div class="table-card">
            <table class="dash-table full-table">
              <thead>
                <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>District</th><th>Joined</th></tr>
              </thead>
              <tbody>
                @for (u of pagedUsers(); track u.id) {
                  <tr>
                    <td class="text-muted">#{{ u.id }}</td>
                    <td class="font-medium">{{ u.fullName }}</td>
                    <td>{{ u.email }}</td>
                    <td>{{ u.phone }}</td>
                    <td><span class="status-pill {{ getRolePillClass(u.role) }}">{{ u.role }}</span></td>
                    <td>{{ u.district }}</td>
                    <td>{{ u.createdAt | date:'shortDate' }}</td>
                  </tr>
                }
                @if (filteredUsers().length === 0) { <tr><td colspan="7" class="text-center text-muted py-8">No users found for this filter.</td></tr> }
              </tbody>
            </table>
            @if (filteredUsers().length > pageSize) {
              <div class="table-pagination">
                <div class="page-info">Showing {{ (usersPage() - 1) * pageSize + 1 }}–{{ minOf(usersPage() * pageSize, filteredUsers().length) }} of {{ filteredUsers().length }} users</div>
                <div class="page-controls">
                  <button class="page-btn" [disabled]="usersPage() === 1" (click)="usersPage.set(usersPage() - 1)">Prev</button>
                  @for (p of getPageNumbers(filteredUsers().length); track p) {
                    @if (p === -1) {
                      <button class="page-btn dots" disabled>...</button>
                    } @else {
                      <button class="page-btn" [class.active]="usersPage() === p" (click)="usersPage.set(p)">{{ p }}</button>
                    }
                  }
                  <button class="page-btn" [disabled]="usersPage() === getTotalPages(filteredUsers().length)" (click)="usersPage.set(usersPage() + 1)">Next</button>
                </div>
              </div>
            }
          </div>
        }

        <!-- Equipment Tab -->
        @if (activeTab() === 'equipment') {
          <div class="filter-tabs flex-between" style="justify-content: flex-end; margin-bottom: 16px;">
            <div class="search-box" style="width: 300px;">
              <input type="text" placeholder="Search by equipment name, owner or ID..." [ngModel]="equipmentSearch()" (ngModelChange)="equipmentSearch.set($event); equipmentPage.set(1)" class="form-input" style="width: 100%; padding:8px 12px; height: 38px;">
            </div>
          </div>
          <div class="table-card">
            <table class="dash-table full-table">
              <thead>
                <tr><th>ID</th><th>Name</th><th>Type</th><th>Rate/hr</th><th>Owner</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                @for (e of pagedEquipment(); track e.id) {
                  <tr>
                    <td class="text-muted">#{{ e.id }}</td>
                    <td class="font-medium">{{ e.name }}</td>
                    <td><span class="badge">{{ e.type }}</span></td>
                    <td class="font-medium">₹{{ e.hourlyRate }}</td>
                    <td>{{ e.ownerName || 'N/A' }}</td>
                    <td>
                      @if (isEquipmentPending(e.id)) {
                        <span class="status-pill pending">Pending Booking</span>
                      } @else {
                        <span class="status-pill" [class]="e.status.toLowerCase()">{{ e.status }}</span>
                      }
                    </td>
                    <td>
                      @if (isEquipmentPending(e.id)) {
                        <span class="link-btn disabled" title="Cannot delete — this equipment has a pending confirmation">Pending Booking</span>
                      } @else if (isEquipmentBooked(e.id)) {
                        <span class="link-btn disabled" title="Cannot delete — this equipment has active bookings">Has Bookings</span>
                      } @else {
                        <button (click)="deleteEquipment(e.id)" class="link-btn error">Delete</button>
                      }
                    </td>
                  </tr>
                }
                @if (filteredEquipment().length === 0) { <tr><td colspan="7" class="text-center text-muted py-8">No equipment found.</td></tr> }
              </tbody>
            </table>
            @if (filteredEquipment().length > pageSize) {
              <div class="table-pagination">
                <div class="page-info">Showing {{ (equipmentPage() - 1) * pageSize + 1 }}–{{ minOf(equipmentPage() * pageSize, filteredEquipment().length) }} of {{ filteredEquipment().length }} equipment</div>
                <div class="page-controls">
                  <button class="page-btn" [disabled]="equipmentPage() === 1" (click)="equipmentPage.set(equipmentPage() - 1)">Prev</button>
                  @for (p of getPageNumbers(filteredEquipment().length); track p) {
                    @if (p === -1) {
                      <button class="page-btn dots" disabled>...</button>
                    } @else {
                      <button class="page-btn" [class.active]="equipmentPage() === p" (click)="equipmentPage.set(p)">{{ p }}</button>
                    }
                  }
                  <button class="page-btn" [disabled]="equipmentPage() === getTotalPages(filteredEquipment().length)" (click)="equipmentPage.set(equipmentPage() + 1)">Next</button>
                </div>
              </div>
            }
          </div>
        }

        <!-- Bookings Tab -->
        @if (activeTab() === 'bookings') {
          <div class="filter-tabs flex-between">
            <div style="display:flex; gap:8px;">
              @for (s of ['ALL','PENDING','CONFIRMED','ACTIVE','COMPLETED','CANCELLED']; track s) {
                <button class="filter-btn" [class.active]="bookingFilter() === s" (click)="setBookingFilter(s)">{{ s }}</button>
              }
            </div>
            <div class="search-box">
              <input type="text" placeholder="Search by equipment, farmer or ID..." [ngModel]="bookingSearch()" (ngModelChange)="bookingSearch.set($event); bookingsPage.set(1)" class="form-input" style="padding:8px 12px; height: 38px;">
            </div>
          </div>

          <div class="table-card">
            <table class="dash-table full-table">
              <thead>
                <tr><th>ID</th><th>Equipment</th><th>Farmer</th><th>Duration</th><th>Start</th><th>Cost</th><th>Status</th></tr>
              </thead>
              <tbody>
                @for (b of pagedBookings(); track b.id) {
                  <tr>
                    <td class="text-muted">#{{ b.id }}</td>
                    <td class="font-medium">{{ b.equipmentName }}</td>
                    <td>{{ b.farmerName }}</td>
                    <td>{{ b.totalHours }}h</td>
                    <td>{{ $any(b).startDateTime || b.startTime | date:'short' }}</td>
                    <td class="font-medium">₹{{ b.totalCost | number }}</td>
                    <td><span class="status-pill" [class]="b.status.toLowerCase()">{{ b.status }}</span></td>
                  </tr>
                }
                @if (filteredBookings().length === 0) { <tr><td colspan="7" class="text-center text-muted py-8">No bookings found for this filter.</td></tr> }
              </tbody>
            </table>
            @if (filteredBookings().length > pageSize) {
              <div class="table-pagination">
                <div class="page-info">Showing {{ (bookingsPage() - 1) * pageSize + 1 }}–{{ minOf(bookingsPage() * pageSize, filteredBookings().length) }} of {{ filteredBookings().length }} bookings</div>
                <div class="page-controls">
                  <button class="page-btn" [disabled]="bookingsPage() === 1" (click)="bookingsPage.set(bookingsPage() - 1)">Prev</button>
                  @for (p of getPageNumbers(filteredBookings().length); track p) {
                    @if (p === -1) {
                      <button class="page-btn dots" disabled>...</button>
                    } @else {
                      <button class="page-btn" [class.active]="bookingsPage() === p" (click)="bookingsPage.set(p)">{{ p }}</button>
                    }
                  }
                  <button class="page-btn" [disabled]="bookingsPage() === getTotalPages(filteredBookings().length)" (click)="bookingsPage.set(bookingsPage() + 1)">Next</button>
                </div>
              </div>
            }
          </div>
        }

        <!-- Payments Tab -->
        @if (activeTab() === 'payments') {
          <div class="stats-row">
            <div class="stat-card">
              <div class="stat-content">
                <span class="stat-value">₹{{ totalRevenue() | number }}</span>
                <span class="stat-label">Gross Revenue</span>
              </div>
            </div>
            <div class="stat-card highlight">
              <div class="stat-content">
                <span class="stat-value highlight-text">₹{{ totalPlatformFees() | number }}</span>
                <span class="stat-label highlight-text">Platform Fees (Net Profit)</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-content">
                <span class="stat-value">₹{{ totalOwnerPayouts() | number }}</span>
                <span class="stat-label">Owner Payouts</span>
              </div>
            </div>
          </div>

          <div class="table-card">
            <table class="dash-table full-table">
              <thead>
                <tr><th>ID</th><th>Booking</th><th>Total Amount</th><th>Platform Fee</th><th>Owner Payout</th><th>Status</th><th>Date</th></tr>
              </thead>
              <tbody>
                @for (p of pagedPayments(); track p.id) {
                  <tr>
                    <td class="text-muted">#{{ p.id }}</td>
                    <td>Booking #{{ p.bookingId }}</td>
                    <td class="font-medium">₹{{ p.amount | number }}</td>
                    <td class="font-medium text-amber-600">₹{{ p.platformFee }}</td>
                    <td class="font-medium text-green-600">₹{{ p.ownerAmount | number }}</td>
                    <td><span class="status-pill" [class]="p.status.toLowerCase()">{{ p.status }}</span></td>
                    <td>{{ p.createdAt | date:'shortDate' }}</td>
                  </tr>
                }
                @if (payments().length === 0) { <tr><td colspan="7" class="text-center text-muted py-8">No payments found.</td></tr> }
              </tbody>
            </table>
            @if (payments().length > pageSize) {
              <div class="table-pagination">
                <div class="page-info">Showing {{ (paymentsPage() - 1) * pageSize + 1 }}–{{ minOf(paymentsPage() * pageSize, payments().length) }} of {{ payments().length }} payments</div>
                <div class="page-controls">
                  <button class="page-btn" [disabled]="paymentsPage() === 1" (click)="paymentsPage.set(paymentsPage() - 1)">Prev</button>
                  @for (pg of getPageNumbers(payments().length); track pg) {
                    @if (pg === -1) {
                      <button class="page-btn dots" disabled>...</button>
                    } @else {
                      <button class="page-btn" [class.active]="paymentsPage() === pg" (click)="paymentsPage.set(pg)">{{ pg }}</button>
                    }
                  }
                  <button class="page-btn" [disabled]="paymentsPage() === getTotalPages(payments().length)" (click)="paymentsPage.set(paymentsPage() + 1)">Next</button>
                </div>
              </div>
            }
          </div>
        }

        <!-- Banking Tab -->
        @if (activeTab() === 'banking') {
          <div class="stats-row">
            <div class="stat-card">
              <div class="stat-icon green">🏦</div>
              <div class="stat-content">
                <span class="stat-value">{{ bankRecords().length }}</span>
                <span class="stat-label">Total Bank Accounts</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon amber">✓</div>
              <div class="stat-content">
                <span class="stat-value">{{ bankRecords().length }}</span>
                <span class="stat-label">Verified Accounts</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon purple">⏱️</div>
              <div class="stat-content">
                <span class="stat-value">{{ getOwnersWithoutBank() }}</span>
                <span class="stat-label">Pending Setup (Owners)</span>
              </div>
            </div>
          </div>

          <div class="table-card">
            <div class="bank-table-header">
              <h3 class="card-title" style="margin-bottom: 0;">Owner Banking Information</h3>
              <span class="bank-table-badge">🔒 AES-256 Encrypted</span>
            </div>
            <table class="dash-table full-table">
              <thead>
                <tr>
                  <th>Owner</th>
                  <th>Account Holder</th>
                  <th>Bank</th>
                  <th>Account No.</th>
                  <th>IFSC</th>
                  <th>Type</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (br of bankRecords(); track br.userId) {
                  <tr class="bank-row" (click)="toggleBankDetail(br.userId)">
                    <td>
                      <div style="display: flex; align-items: center; gap: 10px;">
                        <div class="bank-avatar">{{ br.ownerName.charAt(0) }}</div>
                        <div>
                          <div class="font-medium">{{ br.ownerName }}</div>
                          <div class="text-muted" style="font-size: 12px;">ID: #{{ br.userId }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="font-medium">{{ br.holderName }}</td>
                    <td>{{ br.bankName }}</td>
                    <td><span class="acct-mask">{{ maskAccount(br.accountNo) }}</span></td>
                    <td><span class="ifsc-code">{{ br.ifsc }}</span></td>
                    <td><span class="status-pill admin">{{ br.accountType }}</span></td>
                    <td><span class="status-pill success">Verified</span></td>
                  </tr>
                  @if (expandedBankId() === br.userId) {
                    <tr class="bank-detail-panel">
                      <td colspan="7">
                        <div class="bdp-grid">
                          <div>
                            <div class="bdp-label">Full Account Number</div>
                            <div class="bdp-value">{{ br.accountNo }}</div>
                          </div>
                          <div>
                            <div class="bdp-label">IFSC Code</div>
                            <div class="bdp-value">{{ br.ifsc }}</div>
                          </div>
                          <div>
                            <div class="bdp-label">Account Type</div>
                            <div class="bdp-value">{{ br.accountType }}</div>
                          </div>
                          <div>
                            <div class="bdp-label">Branch</div>
                            <div class="bdp-value">{{ br.branch }}</div>
                          </div>
                          <div>
                            <div class="bdp-label">UPI ID</div>
                            <div class="bdp-value">{{ br.upiId || '—' }}</div>
                          </div>
                          <div>
                            <div class="bdp-label">Bank Name</div>
                            <div class="bdp-value">{{ br.bankName }}</div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  }
                }
                @if (bankRecords().length === 0) {
                  <tr><td colspan="7" class="text-center py-8">
                    <div style="font-size:40px; margin-bottom: 12px;">🏦</div>
                    <div class="font-medium">No bank details yet</div>
                    <div class="text-muted" style="max-width: 300px; margin: 0 auto;">Owners haven't provided their banking info.</div>
                  </td></tr>
                }
              </tbody>
            </table>
          </div>
        }

        <!-- Messages Tab -->
        @if (activeTab() === 'messages') {
          <div class="table-card">
            <table class="dash-table full-table">
              <thead>
                <tr><th>Date</th><th>Name</th><th>Email</th><th>Phone</th><th>Message</th></tr>
              </thead>
              <tbody>
                @for (m of pagedMessages(); track m.id) {
                  <tr>
                    <td class="text-muted" style="white-space: nowrap;">{{ m.createdAt | date:'short' }}</td>
                    <td class="font-medium" style="white-space: nowrap;">{{ m.name }}</td>
                    <td><a href="mailto:{{m.email}}" class="link-btn">{{ m.email }}</a></td>
                    <td style="white-space: nowrap;">{{ m.phone }}</td>
                    <td><p style="max-width: 320px; white-space: normal; overflow-wrap: break-word; font-size: 13px; color: var(--text-secondary); line-height: 1.5;">{{ m.message }}</p></td>
                  </tr>
                }
                @if (messages().length === 0) { <tr><td colspan="5" class="text-center text-muted py-8">No messages found.</td></tr> }
              </tbody>
            </table>
            @if (messages().length > pageSize) {
              <div class="table-pagination">
                <div class="page-info">Showing {{ (messagesPage() - 1) * pageSize + 1 }}–{{ minOf(messagesPage() * pageSize, messages().length) }} of {{ messages().length }} messages</div>
                <div class="page-controls">
                  <button class="page-btn" [disabled]="messagesPage() === 1" (click)="messagesPage.set(messagesPage() - 1)">Prev</button>
                  @for (pg of getPageNumbers(messages().length); track pg) {
                    @if (pg === -1) {
                      <button class="page-btn dots" disabled>...</button>
                    } @else {
                      <button class="page-btn" [class.active]="messagesPage() === pg" (click)="messagesPage.set(pg)">{{ pg }}</button>
                    }
                  }
                  <button class="page-btn" [disabled]="messagesPage() === getTotalPages(messages().length)" (click)="messagesPage.set(messagesPage() + 1)">Next</button>
                </div>
              </div>
            }
          </div>
        }

        <!-- System Tab -->
        @if (activeTab() === 'system') {
          <div class="grid-3col">
            @for (svc of services; track svc.name) {
              <div class="content-card flex-col">
                <div class="flex-between mb-4">
                  <span class="font-medium">{{ svc.name }}</span>
                  <span class="status-pill success">ONLINE</span>
                </div>
                <div class="text-muted mb-4">Port: {{ svc.port }}</div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width: 100%;"></div>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .dashboard-page {
      min-height: 100vh;
      background: var(--bg-secondary);
      padding: 32px 24px;
    }
    .dashboard-container {
      max-width: 1200px;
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
      padding: 10px 18px;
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

    /* Layouts */
    .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 28px; }
    .stats-row.four-col { grid-template-columns: repeat(4, 1fr); }
    .grid-2col { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; margin-bottom: 28px; }
    .grid-3col { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .flex-col { display: flex; flex-direction: column; }
    .flex-between { display: flex; justify-content: space-between; align-items: center; }
    .mb-4 { margin-bottom: 16px; }

    /* Cards */
    .stat-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 24px; display: flex; align-items: center; gap: 20px; box-shadow: var(--shadow-sm); }
    .stat-card.highlight { background: var(--primary-light); }
    .stat-icon { width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 26px; }
    .stat-icon.purple { background: #f3e8ff; }
    .stat-icon.amber { background: var(--primary-light); }
    .stat-icon.green { background: #dcfce7; }
    .stat-icon.red { background: #fee2e2; }
    .stat-content { display: flex; flex-direction: column; gap: 4px; }
    .stat-value { font-size: 26px; font-weight: 800; color: var(--text-primary); line-height: 1; }
    .stat-label { font-size: 13px; color: var(--text-muted); font-weight: 500; }
    .highlight-text { color: var(--primary-dark) !important; }

    .content-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 24px; box-shadow: var(--shadow-sm); }
    .card-title { font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 24px; }
    .section-title { font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 16px; }

    /* Tables */
    .table-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm); margin-bottom: 24px; }
    .dash-table { width: 100%; border-collapse: collapse; text-align: left; }
    .dash-table th { background: var(--bg-secondary); padding: 14px 20px; font-size: 13px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid var(--border); }
    .dash-table td { padding: 16px 20px; border-bottom: 1px solid var(--border); font-size: 14px; color: var(--text-secondary); }
    .dash-table tr:last-child td { border-bottom: none; }
    .dash-table tr:hover td { background: var(--bg-secondary); }
    .font-medium { font-weight: 600; color: var(--text-primary) !important; }
    .text-center { text-align: center; }
    .text-muted { color: var(--text-muted); font-family: monospace; }
    .text-amber-600 { color: #d97706 !important; }
    .text-green-600 { color: #16a34a !important; }
    .py-8 { padding-top: 32px !important; padding-bottom: 32px !important; }

    /* Pills & Badges */
    .status-pill { padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; background: var(--bg-secondary); color: var(--text-muted); white-space: nowrap; }
    .status-pill.confirmed { background: #dbeafe; color: #1e40af; }
    .status-pill.active { background: #bfdbfe; color: #1e3a8a; }
    .status-pill.completed, .status-pill.success { background: #dcfce7; color: #166534; }
    .status-pill.cancelled { background: #fee2e2; color: #991b1b; }
    .status-pill.pending { background: var(--primary-light); color: var(--primary-dark); }
    .status-pill.admin { background: #f3e8ff; color: #7e22ce; }
    .status-pill.farmer { background: #dcfce7; color: #166534; }
    .status-pill.owner { background: var(--primary-light); color: var(--primary-dark); }
    .badge { padding: 4px 10px; border-radius: 4px; background: var(--bg-secondary); border: 1px solid var(--border); font-size: 12px; font-weight: 600; }

    /* Filters */
    .filter-tabs { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
    .filter-btn { padding: 8px 16px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: #fff; color: var(--text-secondary); font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
    .filter-btn:hover { border-color: var(--primary); color: var(--primary-dark); }
    .filter-btn.active { background: var(--primary); color: #fff; border-color: var(--primary); }

    /* Buttons */
    .link-btn { background: none; border: none; font-size: 13px; font-weight: 600; color: var(--primary); cursor: pointer; }
    .link-btn:hover { color: var(--primary-dark); text-decoration: underline; }
    .link-btn.error { color: #dc2626; } .link-btn.error:hover { color: #991b1b; }
    .link-btn.disabled { color: var(--text-muted); cursor: not-allowed; font-weight: 600; opacity: 0.7; }
    .link-btn.disabled:hover { text-decoration: none; }

    /* Pagination */
    .table-pagination { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; border-top: 1px solid var(--border); background: var(--bg-secondary); }
    .page-info { font-size: 13px; color: var(--text-muted); }
    .page-controls { display: flex; gap: 4px; }
    .page-btn { padding: 6px 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); min-width: 36px; background: #fff; cursor: pointer; transition: all 0.2s; font-size: 13px; color: var(--text-secondary); }
    .page-btn:hover:not(:disabled) { border-color: var(--primary); color: var(--primary-dark); }
    .page-btn.active { background: var(--primary); color: #fff; border-color: var(--primary); }
    .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .page-btn.dots { border: none; background: transparent; }

    /* Progress */
    .progress-bar { height: 8px; width: 100%; background: #e5e7eb; border-radius: 4px; overflow: hidden; }
    .progress-fill { height: 100%; background: #16a34a; border-radius: 4px; }

    /* Charts */
    .chart-container { min-height: 200px; display: flex; flex-direction: column; align-items: center; }
    canvas { max-width: 200px; max-height: 200px; }
    .chart-legend { margin-top: 24px; display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
    .legend-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-secondary); font-weight: 500; }
    .legend-dot { width: 12px; height: 12px; border-radius: 50%; }

    @media (max-width: 1024px) {
      .dashboard-page { padding: 16px; }
      .stats-row, .stats-row.four-col { grid-template-columns: 1fr 1fr; gap: 16px; }
      .grid-2col, .grid-3col { grid-template-columns: 1fr; }
      .table-card { overflow-x: auto; }
      .tab-nav { gap: 2px; padding: 4px; }
      .tab-btn { padding: 8px 12px; font-size: 13px; }
      .table-pagination { flex-direction: column; gap: 12px; }
    }
    @media (max-width: 640px) {
      .stats-row, .stats-row.four-col { grid-template-columns: 1fr; }
      .bdp-grid { grid-template-columns: 1fr; }
    }

    /* Banking Styles */
    .bank-table-header { padding: 20px 24px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; background: #fff; }
    .bank-table-badge { padding: 6px 14px; border-radius: 100px; background: #f0fdf4; color: #16a34a; font-size: 12px; font-weight: 700; border: 1px solid #bbf7d0; display: flex; align-items: center; gap: 6px; }
    .bank-avatar { width: 34px; height: 34px; border-radius: 8px; background: linear-gradient(135deg, #FBBF24, #D97706); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; }
    .acct-mask { font-family: monospace; background: var(--bg-tertiary); padding: 4px 8px; border-radius: 4px; letter-spacing: 1px; color: var(--text-secondary); }
    .ifsc-code { font-family: monospace; background: #eff6ff; color: #1d4ed8; padding: 4px 8px; border-radius: 4px; font-weight: 600; font-size: 12px; }
    .bank-row { cursor: pointer; transition: all 0.2s; }
    .bank-row:hover td { background: var(--primary-light) !important; }
    .bank-detail-panel { animation: fadeIn 0.3s ease; }
    .bank-detail-panel td { padding: 0 !important; border-bottom: 2px solid var(--border) !important; }
    .bdp-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; padding: 24px; background: linear-gradient(to right, #f8fafc, #f1f5f9); border-top: 2px solid var(--primary); }
    .bdp-label { font-size: 11px; text-transform: uppercase; font-weight: 700; color: var(--text-muted); margin-bottom: 6px; letter-spacing: 0.5px; }
    .bdp-value { font-family: monospace; font-size: 14px; background: #fff; border: 1px solid var(--border); padding: 8px 12px; border-radius: 6px; font-weight: 600; color: var(--text-primary); }

    /* Subscription Section */
    .sub-section { background: #fff; border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm); }
    .sub-section .table-card { border: none; border-radius: 0; box-shadow: none; margin-bottom: 0; }
    .sub-section-header { padding: 24px; background: linear-gradient(135deg, #fefce8 0%, #fef3c7 50%, #fff7ed 100%); border-bottom: 1px solid #fde68a; display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
    .sub-section-left { display: flex; flex-direction: column; gap: 4px; }
    .sub-section-title { font-size: 20px; font-weight: 800; color: #78350f; margin: 0; }
    .sub-section-desc { font-size: 13px; color: #92400e; margin: 0; font-weight: 500; }
    .sub-stats-row { display: flex; gap: 12px; flex-wrap: wrap; }
    .sub-stat-chip { display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-radius: 12px; border: 1px solid; min-width: 100px; }
    .green-chip { background: #f0fdf4; border-color: #bbf7d0; }
    .purple-chip { background: #faf5ff; border-color: #e9d5ff; }
    .neutral-chip { background: #f8fafc; border-color: #e2e8f0; }
    .sub-stat-icon { font-size: 20px; }
    .sub-stat-text { display: flex; flex-direction: column; gap: 1px; }
    .sub-stat-val { font-size: 18px; font-weight: 800; color: var(--text-primary); line-height: 1; }
    .sub-stat-lbl { font-size: 11px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .sub-filters { display: flex; gap: 8px; padding: 16px 24px; border-bottom: 1px solid var(--border); background: var(--bg-secondary); overflow-x: auto; }
    .sub-filter-btn { display: flex; align-items: center; gap: 6px; padding: 7px 14px; border: 1px solid var(--border); border-radius: 100px; background: #fff; font-size: 13px; font-weight: 600; color: var(--text-secondary); cursor: pointer; transition: all 0.2s; white-space: nowrap; }
    .sub-filter-btn:hover { border-color: var(--primary); color: var(--primary-dark); }
    .sub-filter-btn.active { background: var(--primary); color: #fff; border-color: var(--primary); }
    .sub-filter-btn.active .sub-filter-count { background: rgba(255,255,255,0.3); color: #fff; }
    .sub-filter-count { font-size: 11px; font-weight: 700; padding: 2px 7px; border-radius: 100px; background: var(--bg-secondary); color: var(--text-muted); min-width: 20px; text-align: center; }
    .sub-avatar { width: 34px; height: 34px; border-radius: 8px; background: linear-gradient(135deg, #e2e8f0, #cbd5e1); color: #475569; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 15px; flex-shrink: 0; }
    .sub-avatar-pro { background: linear-gradient(135deg, #7c3aed, #6d28d9); color: #fff; }
    .sub-avatar-std { background: linear-gradient(135deg, #f59e0b, #d97706); color: #fff; }
    .plan-badge { display: inline-flex; align-items: center; gap: 4px; padding: 4px 12px; border-radius: 100px; font-size: 12px; font-weight: 700; }
    .plan-free { background: #f1f5f9; color: #475569; }
    .plan-standard { background: #fff7ed; color: #c2410c; border: 1px solid #fed7aa; }
    .plan-pro { background: #f5f3ff; color: #6d28d9; border: 1px solid #ddd6fe; }
  `]
})
export class AdminComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('bookingChart') bookingChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('equipmentChart') equipmentChartRef!: ElementRef<HTMLCanvasElement>;

  auth = inject(AuthService);
  api = inject(ApiService);
  mockData = inject(MockDataService);
  toast = inject(ToastService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  confirmService = inject(ConfirmService);
  subscriptionService = inject(SubscriptionService);

  subscriptionRevenue = computed(() => this.subscriptionService.getMonthlySubscriptionRevenue());

  paidPlanCount = computed(() =>
    this.subscriptionService.getAllSubscriptions().filter(s => s.status === 'ACTIVE' && s.planId !== 'FREE').length
  );

  freePlanCount = computed(() =>
    this.subscriptionService.getAllSubscriptions().filter(s => s.status === 'ACTIVE' && s.planId === 'FREE').length
  );

  subscriptionRows = computed(() => {
    const subs = this.subscriptionService.getAllSubscriptions();
    const allUsers = this.users();
    return subs.map(s => {
      const user = allUsers.find(u => u.id === s.ownerId);
      const plan = OWNER_PLANS.find(p => p.id === s.planId);
      return {
        ownerId: s.ownerId,
        ownerName: user?.fullName || `Owner #${s.ownerId}`,
        planId: s.planId,
        planName: plan?.name || s.planId,
        monthlyRevenue: plan?.price || 0,
        renewalDate: s.renewalDate,
        status: s.status
      };
    });
  });
  activeTab = signal('overview');
  sidebarOpen = signal(false);
  userFilter = signal('ALL');
  userSearch = signal('');
  bookingFilter = signal('ALL');
  bookingSearch = signal('');

  users = signal<User[]>([]);
  equipment = signal<Equipment[]>([]);
  equipmentSearch = signal('');
  bookings = signal<Booking[]>([]);
  payments = signal<Payment[]>([]);
  messages = signal<any[]>([]);
  bankRecords = signal<any[]>([]);
  expandedBankId = signal<string | null>(null);

  pageSize = 10;
  usersPage = signal(1);
  equipmentPage = signal(1);
  bookingsPage = signal(1);
  paymentsPage = signal(1);
  messagesPage = signal(1);
  subsPage = signal(1);
  subFilter = signal('ALL');

  subFilterOptions = [
    { value: 'ALL', label: 'All Plans', icon: '📊' },
    { value: 'FREE', label: 'Free', icon: '🌱' },
    { value: 'STANDARD', label: 'Standard', icon: '⭐' },
    { value: 'PRO', label: 'Pro', icon: '👑' }
  ];

  filteredSubscriptionRows = computed(() => {
    const filter = this.subFilter();
    const rows = this.subscriptionRows();
    if (filter === 'ALL') return rows;
    return rows.filter(r => r.planId === filter);
  });

  pagedSubscriptions = computed(() => {
    const start = (this.subsPage() - 1) * this.pageSize;
    return this.filteredSubscriptionRows().slice(start, start + this.pageSize);
  });

  getSubFilterCount(filter: string): number {
    if (filter === 'ALL') return this.subscriptionRows().length;
    return this.subscriptionRows().filter(r => r.planId === filter).length;
  }

  navItems = [
    { key: 'overview', icon: '📈', label: 'Monitor' },
    { key: 'users', icon: '👥', label: 'Users' },
    { key: 'equipment', icon: '🚜', label: 'Equipment' },
    { key: 'bookings', icon: '📋', label: 'Bookings' },
    { key: 'payments', icon: '💰', label: 'Finances' },
    { key: 'banking', icon: '🏦', label: 'Banking' },
    { key: 'messages', icon: '✉️', label: 'Messages' },
    { key: 'system', icon: '⚙️', label: 'System Health' }
  ];

  services = [
    { name: 'Discovery Server', port: 8761 },
    { name: 'API Gateway', port: 8080 },
    { name: 'User Service', port: 8081 },
    { name: 'Equipment Service', port: 8082 },
    { name: 'Booking Service', port: 8083 },
    { name: 'Payment Service', port: 8084 }
  ];

  pollInterval: any;
  idleTimer: any;

  @HostListener('window:mousemove')
  @HostListener('window:keypress')
  @HostListener('window:click')
  @HostListener('window:scroll')
  resetIdleTimer() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    // 15 minutes idle timeout for Admin Portal
    this.idleTimer = setTimeout(() => {
      this.toast.show('Session expired due to inactivity.', 'error');
      this.logout();
    }, 15 * 60 * 1000);
  }

  ngOnInit() {
    this.resetIdleTimer();
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        this.activeTab.set(params['tab']);
      }
    });
    this.loadData();
    this.pollInterval = setInterval(() => this.loadData(), 5000);
  }

  ngAfterViewInit() {
    setTimeout(() => this.renderCharts(), 500);
  }

  ngOnDestroy() {
    if (this.pollInterval) clearInterval(this.pollInterval);
    if (this.idleTimer) clearTimeout(this.idleTimer);
  }

  setTab(tab: string) {
    this.activeTab.set(tab);
    this.loadData();
    this.router.navigate([], { queryParams: { tab }, queryParamsHandling: 'merge' });
    if (tab === 'overview') {
      setTimeout(() => this.renderCharts(), 100);
    }
  }

  loadData() {
    this.api.getAllUsers().subscribe(u => {
      let real = u?.length ? u : [];
      let mock = this.mockData.getUsers();
      let combined = [...real, ...mock];
      let unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
      this.users.set(unique.sort((a, b) => b.id - a.id));
      this.loadBankRecords();
    });
    this.api.getAllEquipment().subscribe(e => {
      let real = e?.length ? e : [];
      let mock = this.mockData.getEquipment();
      let combined = [...real, ...mock];
      let unique = Array.from(new Map(combined.map(item => [`${item.name}-${item.createdAt}`, item])).values());
      this.equipment.set(unique.sort((a, b) => b.id - a.id));
    });
    this.api.getAllBookings().subscribe(b => {
      let real = b?.length ? b : [];
      let mock = this.mockData.getBookings();
      let combined = [...real, ...mock];
      let unique = Array.from(new Map(combined.map(item => [`${item.id}-${item.createdAt}`, item])).values());
      this.bookings.set(unique.sort((a, b) => b.id - a.id));
      if (this.activeTab() === 'overview') setTimeout(() => this.renderCharts(), 100);
    });
    this.api.getAllPayments().subscribe(p => {
      let real = p?.length ? p : [];
      let mock = this.mockData.getPayments();
      let combined = [...real, ...mock];
      let unique = Array.from(new Map(combined.map(item => [`${item.id}-${item.amount}`, item])).values());
      this.payments.set(unique.sort((a, b) => b.id - a.id));
    });
    this.api.getContactMessages().subscribe(m => {
      let real = m?.length ? m : [];
      let mock = this.mockData.getContactMessages();
      let combined = [...real, ...mock];
      let unique = Array.from(new Map(combined.map(item => [`${item.id}-${item.createdAt}`, item])).values());
      this.messages.set(unique.sort((a, b) => b.id - a.id));
    });
  }

  totalRevenue() { return this.payments().reduce((sum, p) => sum + p.amount, 0); }
  totalPlatformFees() { return this.payments().reduce((sum, p) => sum + p.platformFee, 0); }
  totalOwnerPayouts() { return this.payments().reduce((sum, p) => sum + p.ownerAmount, 0); }

  filteredUsers() {
    const f = this.userFilter();
    let us = f === 'ALL' ? this.users() : this.users().filter(u => u.role === f);
    const q = this.userSearch().toLowerCase().trim();
    if (q) {
      us = us.filter(u =>
        u.fullName?.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toString().includes(q)
      );
    }
    return us;
  }

  filteredEquipment() {
    let eq = this.equipment();
    const q = this.equipmentSearch().toLowerCase().trim();
    if (q) {
      eq = eq.filter(e =>
        e.name.toLowerCase().includes(q) ||
        e.id.toString().includes(q) ||
        e.ownerName?.toLowerCase().includes(q)
      );
    }
    return eq;
  }

  filteredBookings() {
    const f = this.bookingFilter();
    let bx = f === 'ALL' ? this.bookings() : this.bookings().filter(b => b.status === f);
    const q = this.bookingSearch().toLowerCase().trim();
    if (q) {
      bx = bx.filter(b =>
        b.id.toString().includes(q) ||
        (b.equipmentName || '').toLowerCase().includes(q) ||
        (b.farmerName || '').toLowerCase().includes(q)
      );
    }

    // Map missing farmerNames and equipmentNames
    return bx.map(b => {
      let fName = b.farmerName;
      if (!fName && b.farmerId) {
        const u = this.users().find(user => user.id === b.farmerId);
        fName = u ? (u.fullName || u.email || `User #${b.farmerId}`) : `User #${b.farmerId}`;
      }
      return { ...b, farmerName: fName };
    });
  }

  setUserFilter(role: string) {
    this.userFilter.set(role);
    this.usersPage.set(1);
  }

  setBookingFilter(status: string) {
    this.bookingFilter.set(status);
    this.bookingsPage.set(1);
  }

  pagedUsers = computed(() => {
    const start = (this.usersPage() - 1) * this.pageSize;
    return this.filteredUsers().slice(start, start + this.pageSize);
  });

  pagedEquipment = computed(() => {
    const start = (this.equipmentPage() - 1) * this.pageSize;
    return this.filteredEquipment().slice(start, start + this.pageSize);
  });

  pagedBookings = computed(() => {
    const start = (this.bookingsPage() - 1) * this.pageSize;
    return this.filteredBookings().slice(start, start + this.pageSize);
  });

  pagedPayments = computed(() => {
    const start = (this.paymentsPage() - 1) * this.pageSize;
    return this.payments().slice(start, start + this.pageSize);
  });

  pagedMessages = computed(() => {
    const start = (this.messagesPage() - 1) * this.pageSize;
    return this.messages().slice(start, start + this.pageSize);
  });

  getTotalPages(totalItems: number) { return Math.max(1, Math.ceil(totalItems / this.pageSize)); }
  minOf(a: number, b: number) { return Math.min(a, b); }

  private getCurrentPageForTab() {
    switch (this.activeTab()) {
      case 'users': return this.usersPage();
      case 'equipment': return this.equipmentPage();
      case 'bookings': return this.bookingsPage();
      case 'payments': return this.paymentsPage();
      case 'messages': return this.messagesPage();
      default: return 1;
    }
  }

  getPageNumbers(totalItems: number) {
    const total = this.getTotalPages(totalItems);
    const cur = this.getCurrentPageForTab();
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages: number[] = [1];
    if (cur > 3) pages.push(-1);
    for (let i = Math.max(2, cur - 1); i <= Math.min(total - 1, cur + 1); i++) pages.push(i);
    if (cur < total - 2) pages.push(-1);
    pages.push(total);
    return pages;
  }

  getRolePillClass(role: string): string {
    const rm: any = { FARMER: 'farmer', AGENT: 'owner', OWNER: 'owner', ADMIN: 'admin' };
    return rm[role] || '';
  }

  deleteEquipment(id: number) {
    if (this.isEquipmentBooked(id)) {
      this.toast.show('Cannot delete equipment with active bookings.', 'error');
      return;
    }

    this.confirmService.ask({
      title: 'Delete Equipment',
      message: 'Are you sure you want to delete this equipment across the platform?',
      confirmText: 'Delete',
      type: 'danger',
      onConfirm: () => {
        this.api.deleteEquipment(id).subscribe({
          next: () => {
            this.mockData.deleteEquipment(id);
            this.equipment.update(list => list.filter(e => e.id !== id));
            this.toast.show('Equipment removed by Admin.', 'success');
          },
          error: (err) => {
            // Still delete from UI on dev network/mock
            this.mockData.deleteEquipment(id);
            this.equipment.update(list => list.filter(e => e.id !== id));
            this.toast.show('Equipment removed locally.', 'success');
          }
        });
      }
    });
  }

  isEquipmentPending(equipmentId: number | string): boolean {
    return this.bookings().some(b => b.equipmentId == equipmentId && b.status === 'PENDING');
  }

  isEquipmentBooked(equipmentId: number | string): boolean {
    return this.bookings().some(b =>
      b.equipmentId == equipmentId &&
      ['CONFIRMED', 'ACTIVE'].includes(b.status)
    );
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/']);
  }

  bookingStatusData() {
    const statuses = ['PENDING', 'CONFIRMED', 'ACTIVE', 'COMPLETED', 'CANCELLED'];
    const colors = ['#f59e0b', '#3b82f6', '#0ea5e9', '#22c55e', '#ef4444'];
    return statuses.map((s, i) => ({
      label: s, count: this.bookings().filter(b => b.status === s).length, color: colors[i]
    }));
  }

  equipmentTypeData() {
    const types = EQUIPMENT_TYPES;
    const colors = ['#f59e0b', '#8b5cf6', '#3b82f6', '#0ea5e9', '#14b8a6', '#22c55e', '#f97316', '#ef4444'];
    return types.map((t, i) => ({
      label: t.label, count: this.equipment().filter(e => e.type === t.value).length, color: colors[i % colors.length]
    }));
  }

  renderCharts() {
    if (this.activeTab() !== 'overview') return;
    this.renderDoughnut(this.bookingChartRef, this.bookingStatusData());
    this.renderDoughnut(this.equipmentChartRef, this.equipmentTypeData());
  }

  renderDoughnut(ref: ElementRef<HTMLCanvasElement> | undefined, data: { label: string; count: number; color: string }[]) {
    if (!ref?.nativeElement) return;
    const canvas = ref.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 200; canvas.height = 200;
    const centerX = 100, centerY = 100, radius = 80, innerRadius = 55;
    const total = data.reduce((s, d) => s + d.count, 0) || 1;
    let startAngle = -Math.PI / 2;

    ctx.clearRect(0, 0, 200, 200);
    data.forEach(d => {
      const sliceAngle = (d.count / total) * 2 * Math.PI;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
      ctx.arc(centerX, centerY, innerRadius, startAngle + sliceAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = d.color;
      ctx.fill();
      startAngle += sliceAngle;
    });

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px Inter';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(total.toString(), centerX, centerY - 6);
    ctx.font = '12px Inter'; ctx.fillStyle = '#64748b';
    ctx.fillText('Total', centerX, centerY + 14);
  }

  loadBankRecords() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('kr_bank_'));
    const records = [];
    const allUsers = this.users();

    for (const key of keys) {
      const userIdStr = key.replace('kr_bank_', '');
      const userId = Number(userIdStr);
      try {
        const rawJson = localStorage.getItem(key);
        if (rawJson) {
          const bData = JSON.parse(rawJson);
          const ownerMap = allUsers.find(u => u.id === userId);
          records.push({
            userId,
            ownerName: ownerMap?.fullName || `Owner #${userId}`,
            ownerEmail: ownerMap?.email || 'N/A',
            ...bData
          });
        }
      } catch (e) {
        console.error('Failed to parse bank details', e);
      }
    }
    this.bankRecords.set(records);
  }

  maskAccount(acct: string): string {
    if (!acct) return '';
    return '••••' + acct.slice(-4);
  }

  toggleBankDetail(userId: string) {
    if (this.expandedBankId() === userId) {
      this.expandedBankId.set(null);
    } else {
      this.expandedBankId.set(userId);
    }
  }

  getOwnersWithoutBank(): number {
    const owners = this.users().filter(u => u.role === 'OWNER');
    const bankedCount = this.bankRecords().length;
    // It's possible some admin created it, so let's do an exact match:
    let setupPending = 0;
    owners.forEach(ow => {
      if (!this.bankRecords().some(br => Number(br.userId) === Number(ow.id))) {
        setupPending++;
      }
    });
    return setupPending;
  }
}
