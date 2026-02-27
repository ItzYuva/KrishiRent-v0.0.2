import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { MockDataService } from '../../services/mock-data.service';
import { Booking, CATEGORY_IMAGES, STATUS_COLORS } from '../../models/equipment.model';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-5xl mx-auto px-4 py-8">
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold" style="color: var(--text-primary);">My Bookings</h1>
          <p class="mt-1" style="color: var(--text-secondary);">
            {{ allBookings().length }} total booking{{ allBookings().length !== 1 ? 's' : '' }}
          </p>
        </div>
        <a routerLink="/"
           class="px-5 py-2.5 rounded-xl text-white text-sm font-medium no-underline transition-all ripple"
           style="background: linear-gradient(135deg, #2E7D32, #1B5E20);">
          Browse Equipment
        </a>
      </div>

      <!-- Tabs -->
      <div class="flex gap-2 mb-6 overflow-x-auto pb-2">
        @for (tab of tabs; track tab.key) {
          <button (click)="activeTab.set(tab.key)"
                  class="px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer border-0 whitespace-nowrap"
                  [style.background]="activeTab() === tab.key ? 'var(--accent)' : 'var(--bg-card)'"
                  [style.color]="activeTab() === tab.key ? 'white' : 'var(--text-secondary)'"
                  [style.border]="'1px solid ' + (activeTab() === tab.key ? 'var(--accent)' : 'var(--border)')">
            {{ tab.label }}
            @if (getCountForTab(tab.key) > 0) {
              <span class="ml-1.5 px-1.5 py-0.5 rounded-full text-xs"
                    [style.background]="activeTab() === tab.key ? 'rgba(255,255,255,0.3)' : 'var(--border)'">
                {{ getCountForTab(tab.key) }}
              </span>
            }
          </button>
        }
      </div>

      <!-- Loading Skeletons -->
      @if (loading()) {
        @for (i of [1,2,3]; track i) {
          <div class="mb-4 p-6 rounded-2xl" style="background: var(--bg-card); border: 1px solid var(--border);">
            <div class="flex gap-4">
              <div class="w-20 h-20 rounded-xl skeleton"></div>
              <div class="flex-1 space-y-3">
                <div class="h-5 w-48 skeleton"></div>
                <div class="h-4 w-32 skeleton"></div>
                <div class="h-4 w-64 skeleton"></div>
              </div>
            </div>
          </div>
        }
      }

      <!-- Booking Cards -->
      @if (!loading()) {
        @if (filteredBookings().length === 0) {
          <div class="text-center py-16 rounded-2xl" style="background: var(--bg-card); border: 1px solid var(--border);">
            <div class="text-5xl mb-4">📋</div>
            <h3 class="text-lg font-semibold mb-2" style="color: var(--text-primary);">No bookings found</h3>
            <p style="color: var(--text-secondary);" class="text-sm">
              {{ activeTab() === 'ALL' ? 'You haven\'t made any bookings yet.' : 'No ' + activeTab().toLowerCase() + ' bookings.' }}
            </p>
          </div>
        }

        @for (booking of filteredBookings(); track booking.id) {
          <div class="mb-4 p-6 rounded-2xl transition-all hover:shadow-lg"
               style="background: var(--bg-card); border: 1px solid var(--border);">
            <div class="flex flex-col sm:flex-row gap-4">
              <!-- Image -->
              <div class="w-full sm:w-24 h-32 sm:h-24 rounded-xl overflow-hidden flex-shrink-0">
                <img [src]="getEquipmentImage(booking)"
                     [alt]="booking.equipmentName"
                     class="w-full h-full object-cover">
              </div>

              <!-- Details -->
              <div class="flex-1">
                <div class="flex items-start justify-between mb-2">
                  <div>
                    <h3 class="font-semibold text-lg" style="color: var(--text-primary);">
                      {{ booking.equipmentName || 'Equipment #' + booking.equipmentId }}
                    </h3>
                    <p class="text-sm" style="color: var(--text-secondary);">
                      Booking #{{ booking.id }}
                    </p>
                  </div>
                  <!-- Status Badge -->
                  <span class="px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5"
                        [style.background]="getStatusConfig(booking.status).bg"
                        [style.color]="getStatusConfig(booking.status).color"
                        [style.textDecoration]="booking.status === 'CANCELLED' ? 'line-through' : 'none'">
                    @if (getStatusConfig(booking.status).pulse) {
                      <span class="w-2 h-2 rounded-full inline-block"
                            [style.background]="getStatusConfig(booking.status).color"
                            style="animation: pulse-dot 1.5s infinite;"></span>
                    }
                    {{ booking.status }}
                  </span>
                </div>

                <!-- Info Row -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3 text-sm">
                  <div>
                    <span style="color: var(--text-secondary);">📅 </span>
                    <span style="color: var(--text-primary);">{{ formatDate($any(booking).startDateTime || booking.startTime) }} - {{ formatDate($any(booking).endDateTime || booking.endTime) }}</span>
                  </div>
                  <div>
                    <span style="color: var(--text-secondary);">⏱️ </span>
                    <span style="color: var(--text-primary);">{{ booking.totalHours }} hours</span>
                  </div>
                  <div>
                    <span style="color: var(--text-secondary);">💰 </span>
                    <span class="font-semibold" style="color: var(--accent);">₹{{ booking.totalCost }}</span>
                    <span class="text-xs" style="color: var(--text-secondary);"> (Base ₹{{ booking.baseCost }} + Fee ₹{{ booking.platformFee }})</span>
                  </div>
                </div>

                <!-- Cancel Button -->
                @if (booking.status === 'PENDING' || booking.status === 'CONFIRMED') {
                  <button (click)="showCancelModal(booking)"
                          class="px-4 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-all border-0"
                          style="background: #FFEBEE; color: #C62828;">
                    Cancel Booking
                  </button>
                }
              </div>
            </div>
          </div>
        }
      }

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
              <button class="cm-btn-danger" [disabled]="cancelling()" (click)="confirmCancel()">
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
    @keyframes pulse-dot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(1.5); }
    }
    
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
      .cm-card, .rp-card { max-width: 95vw; }
      .cm-tier { flex-direction: column; align-items: flex-start; gap: 8px; }
      .cm-tier-right { align-self: flex-end; }
      .cm-footer { flex-direction: column; }
    }
  `]
})
export class MyBookingsComponent implements OnInit {
  allBookings = signal<Booking[]>([]);
  loading = signal(true);
  activeTab = signal('ALL');
  cancelTarget = signal<Booking | null>(null);
  cancelling = signal(false);
  refundSuccess = signal(false);
  refundData = signal<{ bookingId: number; totalCost: number; refundPercent: number; refundAmount: number; fee: number }>({ bookingId: 0, totalCost: 0, refundPercent: 0, refundAmount: 0, fee: 0 });

  tabs = [
    { key: 'ALL', label: 'All' },
    { key: 'ACTIVE', label: 'Active' },
    { key: 'PENDING', label: 'Pending' },
    { key: 'CONFIRMED', label: 'Confirmed' },
    { key: 'COMPLETED', label: 'Completed' },
    { key: 'CANCELLED', label: 'Cancelled' }
  ];

  filteredBookings = computed(() => {
    const tab = this.activeTab();
    const bookings = this.allBookings();
    if (tab === 'ALL') return bookings;
    return bookings.filter(b => b.status === tab);
  });

  mockData = inject(MockDataService);

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private toast: ToastService
  ) { }

  ngOnInit() {
    this.loadBookings();
  }

  loadBookings() {
    const user = this.auth.user();
    if (!user) return;
    this.loading.set(true);
    this.api.getBookingsByFarmer(user.id).subscribe(bookings => {
      const realData = bookings?.length ? bookings : [];
      const mockData = this.mockData.getBookings().filter((b: Booking) => b.farmerId === user.id);
      const combined = [...realData, ...mockData];
      const unique = Array.from(new Map(combined.map(item => [`${item.id}-${item.createdAt}`, item])).values());
      this.allBookings.set(unique.sort((a, b) => b.id - a.id));
      this.loading.set(false);
    });
  }

  getCountForTab(key: string): number {
    if (key === 'ALL') return this.allBookings().length;
    return this.allBookings().filter(b => b.status === key).length;
  }

  getEquipmentImage(booking: Booking): string {
    const eq = this.mockData.getEquipment().find(e => e.id === booking.equipmentId);
    if (eq) return eq.imageUrl || CATEGORY_IMAGES[eq.type] || CATEGORY_IMAGES['DEFAULT'];
    return CATEGORY_IMAGES['DEFAULT'];
  }

  getStatusConfig(status: string) {
    const s = STATUS_COLORS[status] || { text: '#f59e0b', bg: 'rgba(245,158,11,0.15)' };
    return { color: s.text, bg: s.bg, pulse: status === 'ACTIVE' };
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  showCancelModal(booking: Booking) {
    this.cancelTarget.set(booking);
  }

  confirmCancel() {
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
    this.api.cancelBooking(target.id).subscribe(result => {
      this.cancelling.set(false);
      this.cancelTarget.set(null);
      if (result) {
        this.refundData.set(snapshot);
        this.refundSuccess.set(true);
        this.loadBookings();
      } else {
        this.toast.show('Failed to cancel booking', 'error');
      }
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
