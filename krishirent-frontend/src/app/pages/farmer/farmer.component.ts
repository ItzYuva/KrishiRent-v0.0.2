import { Component, signal, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { MockDataService } from '../../services/mock-data.service';
import { ConfirmService } from '../../services/confirm.service';
import { NotificationService } from '../../services/notification.service';
import { Booking, Payment } from '../../models/equipment.model';

@Component({
  selector: 'app-farmer',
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
            <h1 class="dash-title">Welcome back, {{ auth.user()?.fullName?.split(' ')?.[0] || 'Farmer' }}!</h1>
            <p class="dash-subtitle">Here's the summary of your farm equipment rentals.</p>
          </div>
          <a routerLink="/equipment" class="btn btn-primary">Book Equipment</a>
        </div>

        <!-- Tab Navigation -->
        <div class="tab-nav">
          @for (tab of tabs; track tab.key) {
            <button class="tab-btn" [class.active]="activeTab() === tab.key" (click)="setTab(tab.key)">
              <span class="tab-icon">{{ tab.icon }}</span>
              <span>{{ tab.label }}</span>
            </button>
          }
        </div>

        <!-- Overview Tab -->
        @if (activeTab() === 'overview') {
          <div class="stats-row">
            <div class="stat-card">
              <div class="stat-icon purple">🚜</div>
              <div class="stat-content">
                <span class="stat-value">{{ activeBookings().length }}</span>
                <span class="stat-label">Active Bookings</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon amber">⏳</div>
              <div class="stat-content">
                <span class="stat-value">{{ pendingBookings().length }}</span>
                <span class="stat-label">Awaiting Owner Approval</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon green">✅</div>
              <div class="stat-content">
                <span class="stat-value">{{ completedBookings().length }}</span>
                <span class="stat-label">Completed</span>
              </div>
            </div>
          </div>

          <div class="dash-section">
            <div class="section-header">
              <h2>Recent Bookings</h2>
              <button class="link-btn" (click)="setTab('bookings')">View All</button>
            </div>
            <div class="table-card">
              <table class="dash-table">
                <thead>
                  <tr>
                    <th>Equipment</th>
                    <th>Start & End Date</th>
                    <th>Cost</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (b of recentBookings(); track b.id) {
                    <tr>
                      <td class="font-medium">{{ b.equipmentName }}</td>
                      <td>{{ $any(b).startDateTime || b.startTime | date:'shortDate' }} - {{ $any(b).endDateTime || b.endTime | date:'shortDate' }}</td>
                      <td class="font-medium">₹{{ b.totalCost | number }}</td>
                      <td>
                        <span class="status-pill" [class]="b.status.toLowerCase()">{{ b.status }}</span>
                      </td>
                    </tr>
                  }
                  @if (recentBookings().length === 0) {
                    <tr><td colspan="4" class="text-center text-muted">No recent bookings found.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- Bookings Tab -->
        @if (activeTab() === 'bookings') {
          <div class="table-card">
            <table class="dash-table full-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Equipment</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Cost</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                @for (b of pagedBookings(); track b.id) {
                  <tr>
                    <td class="text-muted">#{{ b.id }}</td>
                    <td class="font-medium">{{ b.equipmentName }}</td>
                    <td>{{ $any(b).startDateTime || b.startTime | date:'short' }}</td>
                    <td>{{ $any(b).endDateTime || b.endTime | date:'short' }}</td>
                    <td class="font-medium">₹{{ b.totalCost | number }}</td>
                    <td><span class="status-pill" [class]="b.status.toLowerCase()">{{ b.status }}</span></td>
                    <td>
                      @if (b.status === 'PENDING') {
                        <span class="await-badge">⏳ Awaiting owner approval</span>
                        <button class="link-btn error" style="margin-left: 8px;" (click)="openCancelModal(b)">Cancel</button>
                      } @else if (b.status === 'CONFIRMED') {
                        <button class="link-btn error" (click)="openCancelModal(b)">Cancel</button>
                      } @else {
                        <span class="text-muted">-</span>
                      }
                    </td>
                  </tr>
                }
                @if (allBookings().length === 0) {
                  <tr><td colspan="7" class="text-center text-muted py-8">No bookings found.</td></tr>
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

        <!-- Payments Tab -->
        @if (activeTab() === 'payments') {
          @if (allPayments().length > 0) {
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 20px;">
              <div class="stat-card" style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 20px;">
                <div style="font-size: 13px; color: #166534; font-weight: 600;">Total Paid</div>
                <div style="font-size: 24px; font-weight: 800; color: #15803d;">₹{{ totalPaidAmount() | number:'1.0-0' }}</div>
              </div>
              <div class="stat-card" style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 20px;">
                <div style="font-size: 13px; color: #1e40af; font-weight: 600;">Platform Fees</div>
                <div style="font-size: 24px; font-weight: 800; color: #1d4ed8;">₹{{ totalPlatformFees() | number:'1.0-0' }}</div>
              </div>
              <div class="stat-card" style="background: #faf5ff; border: 1px solid #e9d5ff; border-radius: 12px; padding: 20px;">
                <div style="font-size: 13px; color: #6b21a8; font-weight: 600;">Transactions</div>
                <div style="font-size: 24px; font-weight: 800; color: #7c3aed;">{{ allPayments().length }}</div>
              </div>
            </div>
          }
          <div class="table-card">
            <table class="dash-table full-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Transaction ID</th>
                  <th>Booking ID</th>
                  <th>Amount</th>
                  <th>Platform Fee</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                @for (p of pagedPayments(); track p.id) {
                  <tr>
                    <td class="text-muted">#{{ p.id }}</td>
                    <td style="font-size: 12px; font-family: monospace; color: var(--text-muted);">{{ p.transactionId || '—' }}</td>
                    <td>Booking #{{ p.bookingId }}</td>
                    <td class="font-medium">₹{{ p.amount | number }}</td>
                    <td class="text-muted">₹{{ p.platformFee | number }}</td>
                    <td><span class="badge">{{ p.paymentMethod }}</span></td>
                    <td><span class="status-pill" [class]="p.status.toLowerCase()">{{ p.status }}</span></td>
                    <td>{{ p.createdAt | date:'shortDate' }}</td>
                  </tr>
                }
                @if (allPayments().length === 0) {
                  <tr><td colspan="8" class="text-center text-muted py-8">No payments found.</td></tr>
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

        <!-- Profile Tab -->
        @if (activeTab() === 'profile') {
          <div class="content-card profile-card">
            <div class="form-row">
              <div class="form-group">
                <label>Full Name</label>
                <input type="text" class="form-input" [disabled]="true" [value]="auth.user()?.fullName">
              </div>
              <div class="form-group">
                <label>Email Address</label>
                <input type="text" class="form-input" [disabled]="true" [value]="auth.user()?.email">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Phone Number</label>
                <input type="text" class="form-input" [disabled]="true" [value]="auth.user()?.phone">
              </div>
              <div class="form-group">
                <label>Role</label>
                <input type="text" class="form-input" [disabled]="true" [value]="auth.user()?.role">
              </div>
            </div>
            <div class="form-info">
              <span class="icon">ℹ️</span>
              <span>Profile details are currently read-only. Contact support to update the information.</span>
            </div>
          </div>
        }
      </div>
      
      <!-- Cancellation & Refund Policy Modal -->
      @if (cancelTarget()) {
        <div class="cm-overlay" (click)="cancelTarget.set(null)">
          <div class="cm-card" (click)="$event.stopPropagation()">
            <div class="cm-header">
              <div>
                <h2 class="cm-title">Cancel Booking #{{ cancelTarget()!.id }}</h2>
                <p class="cm-subtitle">{{ cancelTarget()!.equipmentName }}</p>
              </div>
              <button class="cm-close" (click)="cancelTarget.set(null)">✕</button>
            </div>
            <div class="cm-body">
              <div class="cm-section">
                <div class="cm-section-header">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                  <span>Cancellation & Refund Policy</span>
                </div>
                <p class="cm-desc">We understand plans change. Here's exactly what happens when you cancel:</p>
              </div>
              
              <div class="cm-tiers">
                <div class="cm-tier" [class.cm-tier-active]="getRefundTier() === 100">
                  <div class="cm-tier-left">
                    <span class="cm-icon">✅</span>
                    <div class="cm-tier-text">
                      <span class="cm-tier-title">Full Refund</span>
                      <span class="cm-tier-desc">&gt; 24 hours before start</span>
                    </div>
                  </div>
                  <div class="cm-tier-right">100%</div>
                </div>
                <div class="cm-tier" [class.cm-tier-active]="getRefundTier() === 80">
                  <div class="cm-tier-left">
                    <span class="cm-icon">⚠️</span>
                    <div class="cm-tier-text">
                      <span class="cm-tier-title">Partial Refund</span>
                      <span class="cm-tier-desc">12 - 24 hours before start</span>
                    </div>
                  </div>
                  <div class="cm-tier-right">80%</div>
                </div>
                <div class="cm-tier" [class.cm-tier-active]="getRefundTier() === 50">
                  <div class="cm-tier-left">
                    <span class="cm-icon">🚫</span>
                    <div class="cm-tier-text">
                      <span class="cm-tier-title">Half Refund</span>
                      <span class="cm-tier-desc">&lt; 12 hours before start</span>
                    </div>
                  </div>
                  <div class="cm-tier-right">50%</div>
                </div>
                <div class="cm-tier" [class.cm-tier-active]="getRefundTier() === 0">
                  <div class="cm-tier-left">
                    <span class="cm-icon">⛔</span>
                    <div class="cm-tier-text">
                      <span class="cm-tier-title">No Refund</span>
                      <span class="cm-tier-desc">After booking starts</span>
                    </div>
                  </div>
                  <div class="cm-tier-right">0%</div>
                </div>
              </div>

              <div class="cm-calc-card">
                <div class="cm-calc-header">
                  <span>💰 Your Refund Estimate</span>
                  <span class="cm-badge" [ngClass]="getRefundBadgeClass()">{{ getRefundTier() }}% Refund</span>
                </div>
                <div class="cm-time-bar">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  <span>{{ getTimeUntilStart() }}</span>
                </div>
                <div class="cm-calc-rows">
                  <div class="cm-calc-row">
                    <span>Total Amount Paid:</span>
                    <span>₹{{ cancelTarget()!.totalCost }}</span>
                  </div>
                  <div class="cm-calc-row">
                    <span>Refund Percentage:</span>
                    <span>{{ getRefundTier() }}%</span>
                  </div>
                  @if (getCancellationFee() > 0) {
                    <div class="cm-calc-row cm-fee-row">
                      <span>Cancellation Fee:</span>
                      <span>₹{{ getCancellationFee() }}</span>
                    </div>
                  }
                  <div class="cm-divider"></div>
                  <div class="cm-calc-row cm-final-row">
                    <span>You Will Receive:</span>
                    <span class="cm-receive-amount">₹{{ getRefundAmount() }}</span>
                  </div>
                </div>
              </div>

              <div class="cm-tip">
                💡 Tip: Cancel early to get a full refund.
              </div>
            </div>
            <div class="cm-footer">
              <button class="cm-btn-outline" (click)="cancelTarget.set(null)">← Keep My Booking</button>
              <button class="cm-btn-danger" [disabled]="cancelling()" (click)="confirmCancelBooking()">
                @if (cancelling()) {
                  <span class="cm-spinner"></span> Processing...
                } @else {
                  Cancel & Get ₹{{ getRefundAmount() }} Back
                }
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Refund Success Popup -->
      @if (refundSuccess()) {
        <div class="cm-overlay" (click)="closeRefundPopup()">
          <div class="rp-card" (click)="$event.stopPropagation()">
            <div class="rp-header">
              <div class="rp-circle">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
              <h2 class="rp-title">Booking Cancelled</h2>
              <p class="rp-subtitle">Your refund has been initiated</p>
            </div>
            <div class="rp-body">
              <div class="rp-amount-card">
                <span class="rp-label">REFUND AMOUNT</span>
                <span class="rp-amount">₹{{ refundData().refundAmount }}</span>
                <span class="rp-sub-amount">of ₹{{ refundData().totalCost }} total</span>
              </div>
              <div class="rp-details-card">
                <div class="rp-row">
                  <span>Booking ID:</span>
                  <span>#{{ refundData().bookingId }}</span>
                </div>
                <div class="rp-row">
                  <span>Original Amount:</span>
                  <span>₹{{ refundData().totalCost }}</span>
                </div>
                <div class="rp-row rp-rate">
                  <span>Refund Rate:</span>
                  <span>{{ refundData().refundPercent }}%</span>
                </div>
                @if (refundData().fee > 0) {
                  <div class="rp-row">
                    <span>Cancellation Fee:</span>
                    <span>₹{{ refundData().fee }}</span>
                  </div>
                }
                <div class="cm-divider"></div>
                <div class="rp-row rp-final">
                  <span>You Will Receive:</span>
                  <span>₹{{ refundData().refundAmount }}</span>
                </div>
              </div>
              <div class="rp-timeline">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                <span>Estimated refund timeline: 3–5 business days to your original payment method.</span>
              </div>
            </div>
            <div class="rp-footer">
              <button class="rp-btn" (click)="closeRefundPopup()">Back to My Bookings</button>
            </div>
          </div>
        </div>
      }
    </div>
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
    .stat-icon { width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 26px; }
    .stat-icon.purple { background: #f3e8ff; }
    .stat-icon.amber { background: var(--primary-light); }
    .stat-icon.green { background: #dcfce7; }
    .stat-content { display: flex; flex-direction: column; gap: 4px; }
    .stat-value { font-size: 26px; font-weight: 800; color: var(--text-primary); line-height: 1; }
    .stat-label { font-size: 13px; color: var(--text-muted); font-weight: 500; }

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
    .py-8 { padding-top: 32px !important; padding-bottom: 32px !important; }

    .status-pill { padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; background: var(--bg-secondary); color: var(--text-muted); }
    .status-pill.confirmed { background: var(--primary-light); color: var(--primary-dark); }
    .status-pill.active { background: #dbeafe; color: #1e40af; }
    .status-pill.completed { background: #dcfce7; color: #166534; }
    .status-pill.cancelled { background: #fee2e2; color: #991b1b; }
    .status-pill.pending { background: #fef9c3; color: #854d0e; }
    .status-pill.paid { background: #dcfce7; color: #166534; }

    .await-badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 600;
      color: #92400e;
      background: #fef3c7;
      padding: 4px 10px;
      border-radius: 12px;
      animation: pulse-await 2s ease-in-out infinite;
    }
    @keyframes pulse-await {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.6; }
    }

    .badge { padding: 4px 10px; border-radius: 4px; background: var(--bg-secondary); border: 1px solid var(--border); font-size: 12px; font-weight: 600; }

    /* Profile Card */
    .content-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 32px; box-shadow: var(--shadow-sm); }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
    .form-group { display: flex; flex-direction: column; gap: 8px; }
    .form-group label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
    .form-input { padding: 12px 16px; border: 1px solid var(--border); border-radius: var(--radius-sm); font-size: 14px; background: var(--bg-secondary); color: var(--text-primary); outline: none; }
    .form-info { background: #eff6ff; color: #1e3a8a; padding: 16px; border-radius: var(--radius-md); font-size: 14px; display: flex; gap: 12px; align-items: center; margin-top: 8px; }

    /* Cancel Refund Modal CSS */
    .cm-overlay { position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,0.55); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; }
    .cm-card { background: #fff; border-radius: 20px; width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; box-shadow: var(--shadow-xl); animation: cm-bounce 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); display: flex; flex-direction: column; }
    .cm-header { padding: 24px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-start; }
    .cm-title { font-size: 18px; font-weight: 800; color: var(--text-primary); margin: 0 0 4px 0; }
    .cm-subtitle { font-size: 13px; color: var(--text-muted); margin: 0; }
    .cm-close { background: var(--bg-secondary); border: none; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; color: var(--text-secondary); cursor: pointer; transition: all 0.2s; }
    .cm-close:hover { background: #e2e8f0; color: var(--text-primary); }
    .cm-body { padding: 24px; display: flex; flex-direction: column; gap: 20px; }
    .cm-section { display: flex; flex-direction: column; gap: 8px; }
    .cm-section-header { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 700; color: var(--text-primary); }
    .cm-desc { font-size: 13px; color: var(--text-muted); margin: 0; }
    .cm-tiers { display: flex; flex-direction: column; gap: 8px; }
    .cm-tier { display: flex; justify-content: space-between; align-items: center; padding: 12px; border-radius: 12px; border: 1px solid var(--border); border-left: 3px solid transparent; background: #fff; transition: all 0.2s; }
    .cm-tier-left { display: flex; align-items: center; gap: 12px; }
    .cm-icon { font-size: 20px; }
    .cm-tier-text { display: flex; flex-direction: column; gap: 2px; }
    .cm-tier-title { font-size: 13px; font-weight: 700; color: var(--text-primary); }
    .cm-tier-desc { font-size: 12px; color: var(--text-muted); }
    .cm-tier-right { font-size: 16px; font-weight: 800; color: var(--text-secondary); }
    
    .cm-tier:nth-child(1).cm-tier-active { border-left-color: #16a34a; background: #f0fdf4; border-color: #bbf7d0; box-shadow: 0 2px 8px rgba(22,163,74,0.1); }
    .cm-tier:nth-child(1).cm-tier-active .cm-tier-right { color: #16a34a; }
    .cm-tier:nth-child(2).cm-tier-active { border-left-color: #f59e0b; background: #FFFBEB; border-color: #fde68a; box-shadow: 0 2px 8px rgba(245,158,11,0.1); }
    .cm-tier:nth-child(2).cm-tier-active .cm-tier-right { color: #f59e0b; }
    .cm-tier:nth-child(3).cm-tier-active { border-left-color: #f97316; background: #fff7ed; border-color: #fed7aa; box-shadow: 0 2px 8px rgba(249,115,22,0.1); }
    .cm-tier:nth-child(3).cm-tier-active .cm-tier-right { color: #f97316; }
    .cm-tier:nth-child(4).cm-tier-active { border-left-color: #ef4444; background: #fef2f2; border-color: #fecaca; box-shadow: 0 2px 8px rgba(239,68,68,0.1); }
    .cm-tier:nth-child(4).cm-tier-active .cm-tier-right { color: #ef4444; }

    .cm-calc-card { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    .cm-calc-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: var(--bg-secondary); border-bottom: 1px solid var(--border); font-size: 14px; font-weight: 700; color: var(--text-primary); }
    .cm-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 700; }
    .cm-green-text { background: #dcfce7; color: #166534; }
    .cm-amber-text { background: #fef3c7; color: #92400e; }
    .cm-orange-text { background: #ffedd5; color: #9a3412; }
    .cm-red-text { background: #fee2e2; color: #991b1b; }
    
    .cm-time-bar { display: flex; align-items: center; gap: 8px; padding: 12px 16px; border-bottom: 1px solid var(--border); font-size: 13px; font-weight: 600; color: var(--text-secondary); background: #fff; }
    .cm-calc-rows { padding: 16px; display: flex; flex-direction: column; gap: 12px; background: #fff; }
    .cm-calc-row { display: flex; justify-content: space-between; font-size: 14px; color: var(--text-secondary); font-weight: 500; }
    .cm-divider { height: 1px; background: var(--border); margin: 4px 0; }
    .cm-final-row { font-size: 16px; color: var(--text-primary); font-weight: 700; align-items: center; }
    .cm-receive-amount { font-size: 20px; font-weight: 800; color: #16a34a; }
    .cm-fee-row { color: #ef4444; }

    .cm-tip { background: #FFFBEB; border: 1px solid #fde68a; border-radius: 8px; padding: 12px; font-size: 13px; color: #92400e; font-weight: 500; }
    .cm-footer { padding: 20px 24px; border-top: 1px solid var(--border); background: var(--bg-secondary); display: flex; gap: 12px; }
    .cm-btn-outline { flex: 1; padding: 12px; background: #fff; border: 1px solid var(--border); border-radius: 8px; font-size: 14px; font-weight: 600; color: var(--text-primary); cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; }
    .cm-btn-outline:hover { background: #f8fafc; border-color: #cbd5e1; }
    .cm-btn-danger { flex: 1; padding: 12px; background: linear-gradient(to bottom, #dc2626, #991b1b); border: none; border-radius: 8px; font-size: 14px; font-weight: 600; color: #fff; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(220,38,38,0.25); display: flex; align-items: center; justify-content: center; gap: 8px; }
    .cm-btn-danger:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(220,38,38,0.35); }
    .cm-btn-danger:disabled { opacity: 0.7; cursor: not-allowed; }
    
    .cm-spinner { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.8s linear infinite; }

    /* Refund Success Popup */
    .rp-card { background: #fff; border-radius: 20px; width: 100%; max-width: 440px; box-shadow: var(--shadow-xl); animation: rp-bounce 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); display: flex; flex-direction: column; overflow: hidden; }
    .rp-header { background: linear-gradient(to bottom, #f0fdf4, #dcfce7); padding: 32px 24px 24px; display: flex; flex-direction: column; align-items: center; text-align: center; border-bottom: 1px solid #bbf7d0; }
    .rp-circle { width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, #16a34a, #15803d); display: flex; align-items: center; justify-content: center; margin-bottom: 16px; animation: rp-pulse 2s infinite; box-shadow: 0 4px 12px rgba(22,163,74,0.3); }
    .rp-title { font-size: 20px; font-weight: 800; color: #166534; margin: 0 0 4px 0; }
    .rp-subtitle { font-size: 14px; color: #15803d; margin: 0; }
    .rp-body { padding: 24px; display: flex; flex-direction: column; gap: 20px; }
    .rp-amount-card { border: 2px solid #22c55e; border-radius: 12px; padding: 20px; display: flex; flex-direction: column; align-items: center; background: #f0fdf4; }
    .rp-label { font-size: 12px; font-weight: 800; color: #16a34a; letter-spacing: 0.5px; margin-bottom: 4px; }
    .rp-amount { font-size: 36px; font-weight: 900; color: #166534; line-height: 1; margin-bottom: 4px; }
    .rp-sub-amount { font-size: 13px; color: #15803d; font-weight: 500; }
    .rp-details-card { border: 1px solid var(--border); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 12px; background: #f8fafc; }
    .rp-row { display: flex; justify-content: space-between; font-size: 14px; color: var(--text-secondary); font-weight: 500; }
    .rp-rate { color: #16a34a; }
    .rp-final span { font-size: 16px; font-weight: 700; color: var(--text-primary); }
    .rp-final span:last-child { color: #16a34a; font-size: 18px; }
    .rp-timeline { background: #EEF2FF; border: 1px solid #C7D2FE; border-radius: 8px; padding: 12px 16px; display: flex; align-items: flex-start; gap: 12px; font-size: 13px; color: #3730A3; line-height: 1.4; }
    .rp-footer { padding: 20px 24px; border-top: 1px solid var(--border); background: var(--bg-secondary); }
    .rp-btn { width: 100%; padding: 14px; background: linear-gradient(135deg, #f59e0b, #d97706); border: none; border-radius: 8px; font-size: 15px; font-weight: 700; color: #fff; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(245,158,11,0.25); }
    .rp-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(245,158,11,0.35); }

    @keyframes blur-in { from { opacity: 0; backdrop-filter: blur(0); } to { opacity: 1; backdrop-filter: blur(6px); } }
    @keyframes cm-bounce { 0% { opacity: 0; transform: scale(0.9) translateY(20px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
    @keyframes rp-bounce { 0% { opacity: 0; transform: scale(0.8); } 100% { opacity: 1; transform: scale(1); } }
    @keyframes rp-pulse { 0% { box-shadow: 0 0 0 0 rgba(22,163,74,0.4); } 70% { box-shadow: 0 0 0 15px rgba(22,163,74,0); } 100% { box-shadow: 0 0 0 0 rgba(22,163,74,0); } }
    @keyframes spin { 100% { transform: rotate(360deg); } }

    @media (max-width: 768px) {
      .dashboard-page { padding: 16px; }
      .dash-header { flex-direction: column; align-items: flex-start; gap: 16px; }
      .stats-row { grid-template-columns: 1fr; gap: 12px; }
      .form-row { grid-template-columns: 1fr; }
      .table-card { overflow-x: auto; }
      .tab-nav { gap: 2px; padding: 4px; }
      .tab-btn { padding: 8px 14px; font-size: 13px; }
      .cm-card, .rp-card { max-width: 95vw; }
      .cm-tier { flex-direction: column; align-items: flex-start; gap: 8px; }
      .cm-tier-right { align-self: flex-end; }
      .cm-footer { flex-direction: column; }
    }
  `]
})
export class FarmerComponent implements OnInit {
  auth = inject(AuthService);
  api = inject(ApiService);
  mockData = inject(MockDataService);
  toast = inject(ToastService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  confirmService = inject(ConfirmService);
  notifService = inject(NotificationService);

  activeTab = signal('overview');

  tabs = [
    { key: 'overview', icon: '📊', label: 'Overview' },
    { key: 'bookings', icon: '📋', label: 'My Bookings' },
    { key: 'payments', icon: '💳', label: 'Payments' },
    { key: 'profile', icon: '👤', label: 'Profile' }
  ];

  allBookings = signal<Booking[]>([]);
  allPayments = signal<Payment[]>([]);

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

  totalPaidAmount = computed(() => this.allPayments().reduce((sum, p) => sum + (p.amount || 0), 0));
  totalPlatformFees = computed(() => this.allPayments().reduce((sum, p) => sum + (p.platformFee || 0), 0));

  cancelTarget = signal<Booking | null>(null);
  cancelling = signal(false);
  refundSuccess = signal(false);
  refundData = signal<{ bookingId: number; totalCost: number; refundPercent: number; refundAmount: number; fee: number }>({ bookingId: 0, totalCost: 0, refundPercent: 0, refundAmount: 0, fee: 0 });

  activeBookings = computed(() => this.allBookings().filter(b => b.status === 'CONFIRMED' || b.status === 'ACTIVE'));
  pendingBookings = computed(() => this.allBookings().filter(b => b.status === 'PENDING'));
  completedBookings = computed(() => this.allBookings().filter(b => b.status === 'COMPLETED'));
  recentBookings = computed(() => this.allBookings().slice(0, 5));
  totalSpent = computed(() => this.completedBookings().reduce((sum, b) => sum + b.totalCost, 0));

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        this.activeTab.set(params['tab']);
      }
    });
    this.loadData();
    // Detect any booking completion notifications for this farmer
    this.notifService.detectCompletedBookings();
  }

  setTab(tab: string) {
    this.activeTab.set(tab);
    this.router.navigate([], { queryParams: { tab }, queryParamsHandling: 'merge' });
  }

  private loadData() {
    const userId = this.auth.user()?.id;
    if (!userId) return;

    this.api.getBookingsByFarmer(userId).subscribe((bookings: Booking[]) => {
      const realData = bookings?.length ? bookings : [];
      const mockData = this.mockData.getBookings().filter((b: Booking) => b.farmerId === userId);
      const combined = [...realData, ...mockData];
      const unique = Array.from(new Map(combined.map(item => [`${item.id}-${item.createdAt}`, item])).values());
      this.allBookings.set(unique.sort((a, b) => b.id - a.id));
    });

    this.api.getPaymentsByFarmer(userId).subscribe((payments: Payment[]) => {
      const realData = payments?.length ? payments : [];
      const mockData = this.mockData.getPayments().filter((p: Payment) => p.farmerId === userId);
      const combined = [...realData, ...mockData];
      const unique = Array.from(new Map(combined.map(item => [`${item.id}-${item.amount}`, item])).values());
      this.allPayments.set(unique.sort((a, b) => b.id - a.id));
    });
  }

  openCancelModal(booking: Booking) {
    this.cancelTarget.set(booking);
  }

  confirmCancelBooking() {
    const target = this.cancelTarget();
    if (!target) return;

    const snapshot = {
      bookingId: target.id,
      totalCost: target.totalCost,
      refundPercent: this.getRefundTier(),
      refundAmount: this.getRefundAmount(),
      fee: this.getCancellationFee()
    };

    this.cancelling.set(true);
    this.api.cancelBooking(target.id).subscribe((res: any) => {
      this.cancelling.set(false);
      this.cancelTarget.set(null);

      if (!res || res.__apiError) {
        // Fallback to simulation mode update
        if ((this.mockData as any).updateBookingStatus) (this.mockData as any).updateBookingStatus(target.id, 'CANCELLED');
      }

      this.refundData.set(snapshot);
      this.refundSuccess.set(true);
      this.loadData();
    });
  }

  closeRefundPopup() {
    this.refundSuccess.set(false);
  }

  getHoursUntilStart(): number {
    const target = this.cancelTarget();
    if (!target) return 999;

    // Check for both startDateTime (backend) and startTime (frontend model/mock)
    const startStr = (target as any).startDateTime || target.startTime;
    if (!startStr) return 999;

    return (new Date(startStr).getTime() - Date.now()) / (1000 * 60 * 60);
  }

  getRefundTier(): number {
    const hours = this.getHoursUntilStart();
    if (hours <= 0) return 0;
    if (hours < 12) return 50;
    if (hours < 24) return 80;
    return 100;
  }

  getRefundAmount(): number {
    const target = this.cancelTarget();
    if (!target) return 0;
    return Math.round(target.totalCost * this.getRefundTier() / 100);
  }

  getCancellationFee(): number {
    const target = this.cancelTarget();
    if (!target) return 0;
    return target.totalCost - this.getRefundAmount();
  }

  getRefundBadgeClass(): string {
    const tier = this.getRefundTier();
    if (tier === 100) return 'cm-green-text';
    if (tier === 80) return 'cm-amber-text';
    if (tier === 50) return 'cm-orange-text';
    return 'cm-red-text';
  }

  getTimeUntilStart(): string {
    const hours = this.getHoursUntilStart();
    if (hours <= 0) return "Booking has already started";
    if (hours < 1) return `${Math.round(hours * 60)} minutes until booking starts`;
    if (hours < 24) return `${Math.floor(hours)} hours until booking starts`;
    const days = Math.floor(hours / 24);
    const hrs = Math.floor(hours % 24);
    return `${days} days ${hrs} hrs until booking starts`;
  }
}
