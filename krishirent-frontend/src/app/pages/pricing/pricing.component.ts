import { Component, signal, computed, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { ConfirmService } from '../../services/confirm.service';
import { SubscriptionService } from '../../services/subscription.service';
import { OWNER_PLANS, OwnerPlan, OwnerPlanId } from '../../models/equipment.model';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="pricing-page">
      <!-- Hero -->
      <section class="pricing-hero">
        <span class="pricing-eyebrow">Simple, Transparent Pricing</span>
        <h1 class="pricing-headline">List Your Equipment.<br>Earn More.</h1>
        <p class="pricing-sub">Start free. Upgrade as your fleet grows. No hidden charges.</p>
      </section>

      <!-- Plan Cards -->
      <section class="pricing-cards">
        @for (plan of plans; track plan.id) {
          <div class="plan-card" [class.plan-card--popular]="plan.id === 'STANDARD'"
               [class.plan-card--pro]="plan.id === 'PRO'">

            @if (plan.id === 'STANDARD') {
              <div class="popular-badge">Most Popular</div>
            }

            <div class="plan-header">
              <h2 class="plan-name">{{ plan.name }}</h2>
              <div class="plan-price">
                @if (plan.price === 0) {
                  <span class="plan-amount">Free</span>
                } @else {
                  <span class="plan-amount">₹{{ plan.price | number }}</span>
                  <span class="plan-period">/month</span>
                }
              </div>
              <p class="plan-desc">{{ plan.description }}</p>
            </div>

            <ul class="plan-features">
              <li class="feature-item">
                <span class="feature-icon check">✓</span>
                @if (plan.maxListings === -1) {
                  Unlimited equipment listings
                } @else {
                  Up to {{ plan.maxListings }} equipment listing{{ plan.maxListings > 1 ? 's' : '' }}
                }
              </li>
              <li class="feature-item" [class.feature-dim]="!plan.priorityListing">
                <span class="feature-icon" [class.check]="plan.priorityListing" [class.cross]="!plan.priorityListing">
                  {{ plan.priorityListing ? '✓' : '✕' }}
                </span>
                Priority listing in search results
              </li>
              <li class="feature-item" [class.feature-dim]="!plan.verifiedBadge">
                <span class="feature-icon" [class.check]="plan.verifiedBadge" [class.cross]="!plan.verifiedBadge">
                  {{ plan.verifiedBadge ? '✓' : '✕' }}
                </span>
                Verified Owner badge
              </li>
              <li class="feature-item">
                <span class="feature-icon check">✓</span>
                {{ supportLabel(plan.supportLevel) }} support
              </li>
              <li class="feature-item">
                <span class="feature-icon check">✓</span>
                7% platform fee per booking
              </li>
            </ul>

            <div class="plan-cta">
              @if (auth.isLoggedIn() && auth.hasRole('OWNER')) {
                @if (currentPlanId() === plan.id) {
                  <button class="btn-plan btn-plan--current" disabled>Current Plan</button>
                } @else {
                  <button class="btn-plan" [class.btn-plan--primary]="plan.id !== 'FREE'"
                          (click)="selectPlan(plan.id)">
                    {{ plan.price === 0 ? 'Downgrade to Free' : 'Upgrade to ' + plan.name }}
                  </button>
                }
              } @else {
                <a routerLink="/auth" [queryParams]="{mode: 'register', role: 'OWNER'}" class="btn-plan btn-plan--primary">
                  Get Started
                </a>
              }
            </div>
          </div>
        }
      </section>

      <!-- Commission info banner -->
      <section class="commission-banner">
        <div class="commission-inner">
          <span class="commission-icon">💡</span>
          <div>
            <strong>7% platform fee on every completed booking.</strong>
            <span> Cancelled bookings are never charged. Your plan subscription and commission are separate — the plan unlocks features, not discounts on commission.</span>
          </div>
        </div>
      </section>

      <!-- FAQ strip -->
      <section class="pricing-faq">
        <h2 class="faq-title">Common Questions</h2>
        <div class="faq-grid">
          <div class="faq-item">
            <h3>When am I charged commission?</h3>
            <p>Only when a booking is <strong>completed</strong>. Pending, confirmed, or cancelled bookings are never charged.</p>
          </div>
          <div class="faq-item">
            <h3>Can I downgrade my plan?</h3>
            <p>Yes. If your active listings exceed the new plan's limit, existing listings stay active but you cannot add new ones until within the limit.</p>
          </div>
          <div class="faq-item">
            <h3>Is GST applicable?</h3>
            <p>18% GST is applied on the rental base cost at checkout. Subscription fees are exclusive of GST.</p>
          </div>
        </div>
      </section>
    </div>

    <!-- Payment Modal -->
    @if (showPaymentModal()) {
      <div class="pay-modal-overlay" (click)="closeModal()">
        <div class="pay-modal" (click)="$event.stopPropagation()">
          @if (paymentProcessing()) {
            <div class="pay-processing">
              <div class="pay-spinner"></div>
              <h3>Processing Payment...</h3>
              <p>Please wait while we confirm your subscription.</p>
            </div>
          } @else {
            <div class="pay-modal-header">
              <h3>Upgrade to {{ pendingPlan()?.name }}</h3>
              <button class="pay-close" (click)="closeModal()">✕</button>
            </div>
            <div class="pay-modal-body">
              <!-- Total -->
              <div class="pay-total-row">
                <span class="pay-total-label">Total</span>
                <span class="pay-total-amount">₹{{ pendingPlan()?.price | number }}</span>
              </div>

              <!-- Payment Methods -->
              <div class="pay-methods-title">SELECT PAYMENT METHOD</div>
              @for (m of paymentMethods; track m.id) {
                <div class="pay-method-card" [class.pay-method-active]="selectedPaymentMethod() === m.id"
                     (click)="selectedPaymentMethod.set(m.id)">
                  <span class="pay-method-icon">{{ m.icon }}</span>
                  <div class="pay-method-info">
                    <span class="pay-method-name">{{ m.name }}</span>
                    <span class="pay-method-desc">{{ m.desc }}</span>
                  </div>
                  <div class="pay-method-radio" [class.pay-method-radio-active]="selectedPaymentMethod() === m.id"></div>
                </div>
              }

              <!-- UPI Section -->
              @if (selectedPaymentMethod() === 'UPI') {
                <div class="pay-qr-box">
                  @if (!showQR()) {
                    <p>Click to generate a unique UPI QR code for this transaction. QR will be valid for 5 minutes.</p>
                    <button class="pay-qr-btn" (click)="generateQR()">Show QR</button>
                  } @else {
                    <div class="pay-qr-display">
                      <div class="pay-qr-placeholder">
                        <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
                          <rect width="120" height="120" rx="8" fill="#F8FAFC"/>
                          <rect x="20" y="20" width="24" height="24" rx="2" fill="#1E293B"/>
                          <rect x="76" y="20" width="24" height="24" rx="2" fill="#1E293B"/>
                          <rect x="20" y="76" width="24" height="24" rx="2" fill="#1E293B"/>
                          <rect x="48" y="20" width="8" height="8" fill="#1E293B"/>
                          <rect x="48" y="32" width="8" height="8" fill="#1E293B"/>
                          <rect x="60" y="48" width="8" height="8" fill="#1E293B"/>
                          <rect x="48" y="48" width="8" height="8" fill="#1E293B"/>
                          <rect x="76" y="48" width="8" height="8" fill="#1E293B"/>
                          <rect x="48" y="60" width="8" height="8" fill="#1E293B"/>
                          <rect x="60" y="60" width="8" height="8" fill="#1E293B"/>
                          <rect x="76" y="60" width="8" height="8" fill="#1E293B"/>
                          <rect x="48" y="76" width="8" height="8" fill="#1E293B"/>
                          <rect x="60" y="76" width="8" height="8" fill="#1E293B"/>
                          <rect x="76" y="76" width="24" height="24" rx="2" fill="#1E293B"/>
                          <rect x="60" y="92" width="8" height="8" fill="#1E293B"/>
                        </svg>
                      </div>
                      <p class="pay-qr-timer">QR valid for {{ formattedTime() }} minutes</p>
                    </div>
                  }
                </div>
                <div class="pay-divider">
                  <span>OR PAY VIA UPI ID</span>
                </div>
                <div class="pay-upi-input-group">
                  <label>UPI ID</label>
                  <input type="text" class="pay-upi-input" placeholder="yourname@upi" [ngModel]="upiId()" (ngModelChange)="upiId.set($event)">
                </div>
              }

              <!-- Card Section -->
              @if (selectedPaymentMethod() === 'CARD') {
                <div class="pay-card-form">
                  <div class="pay-upi-input-group">
                    <label>Card Number</label>
                    <input type="text" class="pay-upi-input" placeholder="1234 5678 9012 3456" maxlength="19" [ngModel]="cardNumber()" (ngModelChange)="cardNumber.set($event)">
                  </div>
                  <div class="pay-card-row">
                    <div class="pay-upi-input-group">
                      <label>Expiry</label>
                      <input type="text" class="pay-upi-input" placeholder="MM/YY" maxlength="5" [ngModel]="cardExpiry()" (ngModelChange)="cardExpiry.set($event)">
                    </div>
                    <div class="pay-upi-input-group">
                      <label>CVV</label>
                      <input type="password" class="pay-upi-input" placeholder="•••" maxlength="4" [ngModel]="cardCvv()" (ngModelChange)="cardCvv.set($event)">
                    </div>
                  </div>
                </div>
              }

              <!-- Net Banking Section -->
              @if (selectedPaymentMethod() === 'NET_BANKING') {
                <div class="pay-card-form">
                  <div class="pay-upi-input-group">
                    <label>Select Bank</label>
                    <select class="pay-upi-input" [ngModel]="selectedBank()" (ngModelChange)="selectedBank.set($event)">
                      <option value="">-- Choose a Bank --</option>
                      <option value="SBI">State Bank of India</option>
                      <option value="HDFC">HDFC Bank</option>
                      <option value="ICICI">ICICI Bank</option>
                      <option value="AXIS">Axis Bank</option>
                    </select>
                  </div>
                </div>
              }

              <button class="btn-plan btn-plan--primary pay-confirm-btn" (click)="confirmPayment()" [disabled]="!canProceedToPay()">
                Pay ₹{{ pendingPlan()?.price | number }}
              </button>
              <p class="pay-note">This is a simulated payment. No real charges will be made.</p>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .pricing-page {
      min-height: 100vh;
      background: var(--bg-secondary);
    }

    /* Hero */
    .pricing-hero {
      text-align: center;
      padding: 72px 24px 48px;
      background: linear-gradient(135deg, #1E293B 0%, #0F172A 100%);
      color: #fff;
    }
    .pricing-eyebrow {
      display: inline-block;
      padding: 6px 16px;
      background: rgba(245,158,11,0.15);
      color: var(--primary);
      border-radius: 20px;
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 20px;
      letter-spacing: 0.5px;
    }
    .pricing-headline {
      font-size: clamp(28px, 5vw, 44px);
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 16px;
      color: #fff;
    }
    .pricing-sub {
      font-size: 17px;
      color: rgba(255,255,255,0.7);
      max-width: 480px;
      margin: 0 auto;
      line-height: 1.6;
    }

    /* Plan Cards */
    .pricing-cards {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      max-width: 1100px;
      margin: -40px auto 0;
      padding: 0 24px 48px;
      position: relative;
      z-index: 2;
    }

    .plan-card {
      background: #fff;
      border: 1.5px solid var(--border);
      border-radius: var(--radius-xl);
      padding: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: all 0.3s;
      position: relative;
    }
    .plan-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 40px rgba(0,0,0,0.08);
    }

    .plan-card--popular {
      border: 2px solid var(--primary);
      box-shadow: 0 8px 32px rgba(245,158,11,0.15);
    }
    .plan-card--pro {
      background: #1E293B;
      color: #fff;
      border-color: #334155;
    }

    .popular-badge {
      background: var(--primary);
      color: #fff;
      text-align: center;
      padding: 6px;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .plan-header {
      padding: 32px 28px 0;
    }
    .plan-name {
      font-size: 22px;
      font-weight: 800;
      margin-bottom: 12px;
    }
    .plan-price {
      display: flex;
      align-items: baseline;
      gap: 4px;
      margin-bottom: 12px;
    }
    .plan-amount {
      font-size: 36px;
      font-weight: 800;
      color: var(--primary);
    }
    .plan-card--pro .plan-amount { color: #FDE68A; }
    .plan-period {
      font-size: 16px;
      color: var(--text-muted);
    }
    .plan-card--pro .plan-period { color: rgba(255,255,255,0.5); }
    .plan-desc {
      font-size: 14px;
      color: var(--text-secondary);
      line-height: 1.5;
      margin-bottom: 0;
    }
    .plan-card--pro .plan-desc { color: rgba(255,255,255,0.6); }

    /* Features */
    .plan-features {
      list-style: none;
      padding: 24px 28px;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 14px;
      flex: 1;
    }
    .feature-item {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      color: var(--text-primary);
    }
    .plan-card--pro .feature-item { color: rgba(255,255,255,0.85); }
    .feature-dim {
      color: var(--text-muted) !important;
    }
    .plan-card--pro .feature-dim { color: rgba(255,255,255,0.35) !important; }
    .feature-icon {
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      font-size: 12px;
      font-weight: 800;
      flex-shrink: 0;
    }
    .feature-icon.check {
      background: #dcfce7;
      color: #16a34a;
    }
    .feature-icon.cross {
      background: #fee2e2;
      color: #ef4444;
    }
    .plan-card--pro .feature-icon.check { background: rgba(34,197,94,0.2); color: #4ade80; }
    .plan-card--pro .feature-icon.cross { background: rgba(239,68,68,0.2); color: #f87171; }

    /* CTA */
    .plan-cta {
      padding: 0 28px 28px;
    }
    .btn-plan {
      display: block;
      width: 100%;
      padding: 14px;
      border-radius: var(--radius-md);
      font-size: 15px;
      font-weight: 700;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
      text-decoration: none;
      border: 1.5px solid var(--border);
      background: #fff;
      color: var(--text-primary);
    }
    .btn-plan:hover {
      border-color: var(--primary);
      color: var(--primary-dark);
    }
    .btn-plan--primary {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }
    .btn-plan--primary:hover {
      background: var(--primary-dark);
      border-color: var(--primary-dark);
      color: #fff;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(245,158,11,0.3);
    }
    .btn-plan--current {
      background: var(--bg-secondary);
      color: var(--text-muted);
      cursor: not-allowed;
      border-color: var(--border);
    }
    .plan-card--pro .btn-plan { background: #334155; color: #fff; border-color: #475569; }
    .plan-card--pro .btn-plan--primary { background: #FDE68A; color: #1E293B; border-color: #FDE68A; }
    .plan-card--pro .btn-plan--primary:hover { background: #FCD34D; border-color: #FCD34D; }

    /* Commission banner */
    .commission-banner {
      max-width: 1100px;
      margin: 0 auto 48px;
      padding: 0 24px;
    }
    .commission-inner {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      background: #FFFBEB;
      border: 1px solid #FDE68A;
      border-radius: var(--radius-lg);
      padding: 24px;
      font-size: 14px;
      color: #78350F;
      line-height: 1.6;
    }
    .commission-icon {
      font-size: 24px;
      flex-shrink: 0;
    }

    /* FAQ */
    .pricing-faq {
      max-width: 1100px;
      margin: 0 auto;
      padding: 0 24px 80px;
    }
    .faq-title {
      font-size: 24px;
      font-weight: 800;
      color: var(--text-primary);
      text-align: center;
      margin-bottom: 32px;
    }
    .faq-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }
    .faq-item {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 24px;
    }
    .faq-item h3 {
      font-size: 15px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 10px;
    }
    .faq-item p {
      font-size: 14px;
      color: var(--text-secondary);
      line-height: 1.6;
      margin: 0;
    }

    /* Payment Modal */
    .pay-modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
    }
    .pay-modal {
      background: #fff;
      border-radius: var(--radius-xl);
      max-width: 420px;
      width: 100%;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0,0,0,0.2);
      animation: modalSlide 0.3s ease;
    }
    @keyframes modalSlide {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .pay-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
    }
    .pay-modal-header h3 { font-size: 18px; font-weight: 700; margin: 0; }
    .pay-close { background: none; border: none; font-size: 20px; cursor: pointer; color: var(--text-muted); }
    .pay-modal-body { padding: 24px; overflow-y: auto; }
    .pay-plan-summary {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--bg-secondary);
      border-radius: var(--radius-md);
      padding: 16px;
      margin-bottom: 16px;
    }
    .pps-name { font-weight: 700; font-size: 15px; }
    .pps-price { font-weight: 800; font-size: 18px; color: var(--primary-dark); }
    .pay-note {
      font-size: 13px;
      color: var(--text-muted);
      text-align: center;
      margin-bottom: 20px;
    }
    .pay-confirm-btn { margin-top: 16px; }
    .pay-confirm-btn:disabled { opacity: 0.5; cursor: not-allowed; pointer-events: none; }
    .pay-processing {
      padding: 48px 24px;
      text-align: center;
    }
    .pay-processing h3 { font-size: 18px; margin-bottom: 8px; }
    .pay-processing p { font-size: 14px; color: var(--text-secondary); }
    .pay-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--border);
      border-top-color: var(--primary);
      border-radius: 50%;
      margin: 0 auto 20px;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Payment Total */
    .pay-total-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 16px; background: #FFFBEB; border-radius: var(--radius-md);
      border: 1px solid #FDE68A; margin-bottom: 20px;
    }
    .pay-total-label { font-weight: 700; font-size: 16px; color: var(--primary-dark); }
    .pay-total-amount { font-weight: 800; font-size: 22px; color: var(--text-primary); }

    /* Payment Methods */
    .pay-methods-title {
      font-size: 12px; font-weight: 700; color: var(--text-muted);
      text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px;
    }
    .pay-method-card {
      display: flex; align-items: center; gap: 14px;
      padding: 14px 16px; border: 1.5px solid var(--border);
      border-radius: var(--radius-md); cursor: pointer;
      transition: all 0.2s; margin-bottom: 8px;
    }
    .pay-method-card:hover { border-color: var(--primary); }
    .pay-method-active { border-color: var(--primary); background: #FFFBEB; box-shadow: 0 0 0 3px rgba(245,158,11,0.1); }
    .pay-method-icon { font-size: 28px; width: 40px; text-align: center; flex-shrink: 0; }
    .pay-method-info { display: flex; flex-direction: column; flex: 1; }
    .pay-method-name { font-size: 15px; font-weight: 700; color: var(--text-primary); }
    .pay-method-desc { font-size: 12px; color: var(--text-muted); }
    .pay-method-radio {
      width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--border);
      flex-shrink: 0; transition: all 0.2s; position: relative;
    }
    .pay-method-radio-active {
      border-color: var(--primary);
    }
    .pay-method-radio-active::after {
      content: ''; position: absolute; inset: 3px;
      background: var(--primary); border-radius: 50%;
    }

    /* QR Section */
    .pay-qr-box {
      margin-top: 16px; padding: 24px; text-align: center;
      background: var(--bg-secondary); border-radius: var(--radius-lg);
    }
    .pay-qr-box p { font-size: 14px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 16px; }
    .pay-qr-btn {
      padding: 10px 28px; border: 1.5px solid var(--text-primary);
      border-radius: var(--radius-md); background: #fff;
      font-size: 14px; font-weight: 700; cursor: pointer;
      transition: all 0.2s;
    }
    .pay-qr-btn:hover { background: var(--text-primary); color: #fff; }
    .pay-qr-display { display: flex; flex-direction: column; align-items: center; gap: 12px; }
    .pay-qr-placeholder { padding: 12px; background: #fff; border-radius: var(--radius-md); border: 1px solid var(--border); }
    .pay-qr-timer { font-size: 12px; color: var(--text-muted); font-weight: 600; }

    /* Divider */
    .pay-divider {
      display: flex; align-items: center; gap: 12px; margin: 20px 0;
    }
    .pay-divider::before, .pay-divider::after {
      content: ''; flex: 1; height: 1px; background: var(--border);
    }
    .pay-divider span { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; white-space: nowrap; }

    /* UPI Input */
    .pay-upi-input-group { margin-bottom: 12px; }
    .pay-upi-input-group label { font-size: 12px; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 6px; text-transform: uppercase; }
    .pay-upi-input {
      width: 100%; padding: 12px 14px; border: 1.5px solid var(--border);
      border-radius: var(--radius-md); font-size: 14px; background: #fff;
      transition: border 0.2s; box-sizing: border-box;
    }
    .pay-upi-input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(245,158,11,0.1); }

    /* Card form */
    .pay-card-form { margin-top: 16px; }
    .pay-card-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

    .pay-note {
      font-size: 12px; color: var(--text-muted);
      text-align: center; margin-top: 12px; margin-bottom: 0;
    }

    @media (max-width: 900px) {
      .pricing-cards { grid-template-columns: 1fr; max-width: 420px; }
      .faq-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class PricingComponent implements OnDestroy {
  auth = inject(AuthService);
  private subscription = inject(SubscriptionService);
  private router = inject(Router);
  private toast = inject(ToastService);
  private confirmService = inject(ConfirmService);

  plans = OWNER_PLANS;

  showPaymentModal = signal(false);
  pendingPlanId = signal<OwnerPlanId | null>(null);
  paymentProcessing = signal(false);
  selectedPaymentMethod = signal('UPI');
  showQR = signal(false);
  qrTimer = signal(300);
  private qrInterval: any;

  upiId = signal('');
  cardNumber = signal('');
  cardExpiry = signal('');
  cardCvv = signal('');
  selectedBank = signal('');

  formattedTime = computed(() => {
    const t = this.qrTimer();
    const m = Math.floor(t / 60);
    const s = t % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  });

  generateQR() {
    this.showQR.set(true);
    this.qrTimer.set(300);
    if (this.qrInterval) clearInterval(this.qrInterval);
    this.qrInterval = setInterval(() => {
      if (this.qrTimer() > 0) {
        this.qrTimer.update(t => t - 1);
      } else {
        clearInterval(this.qrInterval);
        this.showQR.set(false); // Hide QR when timer expires
      }
    }, 1000);
  }

  closeModal() {
    this.showPaymentModal.set(false);
    this.pendingPlanId.set(null);
    this.showQR.set(false);
    if (this.qrInterval) clearInterval(this.qrInterval);
  }

  ngOnDestroy() {
    if (this.qrInterval) clearInterval(this.qrInterval);
  }

  paymentMethods = [
    { id: 'UPI', name: 'UPI', desc: 'Google Pay, PhonePe, Paytm', icon: '📱' },
    { id: 'CARD', name: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay', icon: '💳' },
    { id: 'NET_BANKING', name: 'Net Banking', desc: 'All major banks supported', icon: '🏦' }
  ];

  canProceedToPay = computed(() => {
    const method = this.selectedPaymentMethod();
    if (method === 'UPI') {
      const upiRegex = /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/;
      return this.showQR() || upiRegex.test(this.upiId());
    }
    if (method === 'CARD') {
      const num = this.cardNumber().replace(/\D/g, '');
      const exp = this.cardExpiry();
      const cvv = this.cardCvv().replace(/\D/g, '');
      return num.length >= 15 && exp.length === 5 && exp.includes('/') && cvv.length >= 3;
    }
    if (method === 'NET_BANKING') {
      return !!this.selectedBank();
    }
    return false;
  });

  currentPlanId = computed(() => {
    const u = this.auth.user();
    if (!u) return null;
    return this.subscription.getPlan(u.id).id;
  });

  pendingPlan = computed(() => {
    const id = this.pendingPlanId();
    if (!id) return null;
    return OWNER_PLANS.find(p => p.id === id) ?? null;
  });

  supportLabel(level: string): string {
    switch (level) {
      case 'community': return 'Community';
      case 'email': return 'Email';
      case 'priority': return 'Priority';
      default: return level;
    }
  }

  selectPlan(planId: OwnerPlanId) {
    if (planId === 'FREE' && this.currentPlanId() !== 'FREE') {
      this.confirmService.ask({
        title: 'Downgrade to Free?',
        message: 'Your existing listings will remain active, but you won\'t be able to add new ones if they exceed the Free plan limit (2 listings).',
        onConfirm: () => {
          const u = this.auth.user();
          if (u) {
            this.subscription.upgradePlan(u.id, planId);
            this.toast.show('Plan downgraded to Free.', 'info');
          }
        }
      });
    } else {
      this.pendingPlanId.set(planId);
      this.showPaymentModal.set(true);
    }
  }

  confirmPayment() {
    this.paymentProcessing.set(true);
    setTimeout(() => {
      const u = this.auth.user();
      const planId = this.pendingPlanId();
      if (u && planId) {
        this.subscription.upgradePlan(u.id, planId);
        const plan = OWNER_PLANS.find(p => p.id === planId);
        this.toast.show(`Plan upgraded to ${plan?.name}!`, 'success');
      }
      this.paymentProcessing.set(false);
      this.closeModal();
    }, 1500);
  }
}
