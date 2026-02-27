import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-owner-agreement',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="agreement-page">
      <div class="agreement-container">
        <!-- Welcome Header -->
        <div class="welcome-header">
          <div class="welcome-icon">🤝</div>
          <h1>Welcome aboard, {{ (auth.user()?.fullName || 'Partner').split(' ')[0] }}!</h1>
          <p>Before you start listing equipment, please review our partnership terms. This ensures a safe and transparent experience for both you and the farmers.</p>
        </div>

        <!-- Terms Cards -->
        <div class="terms-grid">
          <div class="term-card">
            <div class="tc-icon">🚜</div>
            <h3>Equipment Standards</h3>
            <p>All listed equipment must be in safe, working condition with accurate descriptions, genuine photos, and fair pricing.</p>
          </div>
          <div class="term-card">
            <div class="tc-icon">📅</div>
            <h3>Booking Commitments</h3>
            <p>You agree to honor all confirmed bookings. A 1-hour transit buffer is automatically applied. Owner cancellations within 24 hours may incur penalties.</p>
          </div>
          <div class="term-card">
            <div class="tc-icon">💰</div>
            <h3>Pricing & Payouts</h3>
            <p>You set your hourly rates. A <strong>5% platform fee</strong> applies per booking. Payouts are processed to your bank within 3–5 business days.</p>
          </div>
          <div class="term-card">
            <div class="tc-icon">🛡️</div>
            <h3>Liability & Safety</h3>
            <p>You are responsible for insurance and maintenance. KrishiRent mediates disputes but is not liable for damage during rental periods.</p>
          </div>
        </div>

        <!-- Key Terms Summary -->
        <div class="key-terms-box">
          <h3>📋 Key Terms Summary</h3>
          <div class="terms-list">
            <div class="term-item">
              <span class="check">✓</span>
              <span>Daily billing cap at 8 hours — longer bookings won't cost farmers more</span>
            </div>
            <div class="term-item">
              <span class="check">✓</span>
              <span>Fuel is not included — farmers provide their own fuel on-site</span>
            </div>
            <div class="term-item">
              <span class="check">✓</span>
              <span>Consistently low ratings (below 3.0) may reduce your listing visibility</span>
            </div>
            <div class="term-item">
              <span class="check">✓</span>
              <span>KrishiRent reserves the right to suspend accounts that violate these terms</span>
            </div>
            <div class="term-item">
              <span class="check">✓</span>
              <span>You can update or remove your listings at any time — no lock-in</span>
            </div>
          </div>
        </div>

        <!-- Consent -->
        <div class="consent-box">
          <label class="consent-row" (click)="termsAccepted.set(!termsAccepted())">
            <div class="checkbox" [class.checked]="termsAccepted()">
              @if (termsAccepted()) { <span>✓</span> }
            </div>
            <span>I have read and agree to the <strong>Equipment Owner Agreement</strong>, Terms of Service, and Liability Policy.</span>
          </label>
        </div>

        <!-- Actions -->
        <div class="action-bar">
          <a routerLink="/" class="btn-cancel">← Back to Home</a>
          <button class="btn-agree"
                  [disabled]="!termsAccepted()"
                  (click)="onAgree()">
            Agree & Continue
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .agreement-page {
      min-height: calc(100vh - var(--navbar-height));
      background: linear-gradient(180deg, #FFFBEB 0%, var(--bg-secondary) 40%);
      padding: 48px 20px 80px;
    }
    .agreement-container { max-width: 860px; margin: 0 auto; }

    /* Welcome Header */
    .welcome-header { text-align: center; margin-bottom: 48px; }
    .welcome-icon { font-size: 56px; margin-bottom: 20px; }
    .welcome-header h1 {
      font-size: 32px; font-weight: 800; color: var(--text-primary);
      margin-bottom: 12px; font-family: var(--font-heading);
    }
    .welcome-header p {
      font-size: 16px; color: var(--text-secondary); line-height: 1.7;
      max-width: 580px; margin: 0 auto;
    }

    /* Terms Grid */
    .terms-grid {
      display: grid; grid-template-columns: repeat(2, 1fr);
      gap: 20px; margin-bottom: 32px;
    }
    .term-card {
      background: #fff; border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 28px;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .term-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.06);
    }
    .tc-icon { font-size: 32px; margin-bottom: 16px; }
    .term-card h3 {
      font-size: 16px; font-weight: 700; color: var(--text-primary);
      margin-bottom: 10px;
    }
    .term-card p {
      font-size: 14px; color: var(--text-secondary); line-height: 1.6; margin: 0;
    }
    .term-card p strong { color: var(--text-primary); }

    /* Key Terms Box */
    .key-terms-box {
      background: #fff; border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 32px;
      margin-bottom: 28px;
    }
    .key-terms-box h3 {
      font-size: 16px; font-weight: 700; color: var(--text-primary);
      margin-bottom: 20px;
    }
    .terms-list { display: flex; flex-direction: column; gap: 14px; }
    .term-item {
      display: flex; align-items: flex-start; gap: 12px;
      font-size: 14px; color: var(--text-secondary); line-height: 1.5;
    }
    .check {
      width: 22px; height: 22px; min-width: 22px;
      background: #dcfce7; color: #16a34a; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 700; margin-top: 1px;
    }

    /* Consent */
    .consent-box {
      background: var(--primary-light); border: 1.5px solid var(--primary);
      border-radius: var(--radius-lg); padding: 24px;
      margin-bottom: 28px;
    }
    .consent-row {
      display: flex; align-items: flex-start; gap: 14px;
      cursor: pointer; user-select: none;
      font-size: 15px; color: var(--text-primary); line-height: 1.5;
    }
    .checkbox {
      width: 24px; height: 24px; min-width: 24px; border-radius: 6px;
      border: 2px solid var(--border); background: #fff;
      display: flex; align-items: center; justify-content: center;
      transition: all 0.2s; margin-top: 1px;
    }
    .checkbox.checked {
      background: var(--primary); border-color: var(--primary);
      color: #fff; font-size: 14px; font-weight: 700;
    }

    /* Actions */
    .action-bar {
      display: flex; justify-content: space-between; align-items: center;
    }
    .btn-cancel {
      font-size: 14px; font-weight: 600; color: var(--text-muted);
      text-decoration: none; transition: color 0.2s;
    }
    .btn-cancel:hover { color: var(--text-primary); }
    .btn-agree {
      padding: 14px 40px; border: none; border-radius: var(--radius-full);
      background: var(--primary); color: #fff;
      font-size: 16px; font-weight: 700; font-family: var(--font-body);
      cursor: pointer; transition: all 0.2s;
      box-shadow: 0 4px 12px rgba(245,158,11,0.3);
    }
    .btn-agree:hover { background: var(--primary-dark); transform: translateY(-1px); }
    .btn-agree:disabled {
      opacity: 0.4; cursor: not-allowed;
      box-shadow: none; transform: none;
    }

    /* Modal Styles */
    .modal-overlay {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(6px);
      z-index: 999; display: flex; align-items: center; justify-content: center; padding: 20px;
      animation: bmFadeIn 0.2s ease-out;
    }
    .bank-modal {
      background: #fff; border-radius: 20px; width: 100%; max-width: 580px; max-height: 85vh;
      display: flex; flex-direction: column; overflow: hidden;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      animation: bmBounceIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .bm-header {
      padding: 32px 32px 24px; border-bottom: 1px solid var(--border); text-align: center; position: relative;
    }
    .bm-badge {
      display: inline-block; padding: 4px 12px; background: var(--bg-tertiary); color: var(--text-secondary);
      border-radius: 100px; font-size: 12px; font-weight: 600; margin-bottom: 16px; letter-spacing: 0.5px;
    }
    .bm-icon { font-size: 40px; line-height: 1; margin-bottom: 16px; }
    .bm-header h2 { font-size: 24px; font-weight: 800; color: var(--text-primary); margin-bottom: 8px; }
    .bm-header p { font-size: 14px; color: var(--text-secondary); margin: 0; }
    .bm-progress-bg {
      position: absolute; bottom: -1px; left: 0; right: 0; height: 3px; background: var(--border);
    }
    .bm-progress-fill {
      height: 100%; background: linear-gradient(90deg, var(--primary), #22c55e); transition: width 0.3s ease;
    }
    .bm-body {
      padding: 24px 32px; overflow-y: auto; display: flex; flex-direction: column; gap: 20px;
    }
    .bm-row { display: flex; flex-direction: column; gap: 20px; }
    .bm-row.two-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .req { color: #ef4444; }
    .form-input.bm-error, .form-select.bm-error {
      border-color: #ef4444; box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }
    .form-select {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748B'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
      background-position: right 12px center; background-repeat: no-repeat; background-size: 16px; padding-right: 36px;
    }
    .bm-security {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      padding: 16px; background: #f0fdf4; color: #15803d; border-radius: var(--radius-md);
      font-size: 13px; font-weight: 500; margin-top: 8px;
    }
    .bm-footer {
      padding: 20px 32px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between;
      background: var(--bg-secondary);
    }
    .bm-skip-btn {
      background: none; border: none; font-size: 14px; font-weight: 600; color: var(--text-muted); cursor: pointer; transition: color 0.2s;
    }
    .bm-skip-btn:hover:not(:disabled) { color: var(--text-primary); }
    .bm-submit-btn {
      padding: 12px 28px; border: none; border-radius: var(--radius-full);
      background: linear-gradient(135deg, #16a34a, #15803d); color: #fff;
      font-size: 15px; font-weight: 600; cursor: pointer; transition: all 0.2s;
      box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25); display: flex; align-items: center;
    }
    .bm-submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(22, 163, 74, 0.35); }
    .bm-submit-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; box-shadow: none; }

    @keyframes bmFadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes bmBounceIn {
      0% { opacity: 0; transform: scale(0.95) translateY(10px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }

    /* Responsive */
    @media (max-width: 640px) {
      .terms-grid { grid-template-columns: 1fr; }
      .welcome-header h1 { font-size: 24px; }
      .action-bar { flex-direction: column-reverse; gap: 16px; align-items: stretch; text-align: center; }
      .btn-agree { width: 100%; }
      .bm-row.two-cols { grid-template-columns: 1fr; gap: 20px; }
      .bank-modal { max-width: 95vw; }
      .bm-header, .bm-body, .bm-footer { padding-left: 20px; padding-right: 20px; }
    }
  `]
})
export class OwnerAgreementComponent {
  auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  termsAccepted = signal(false);

  onAgree() {
    if (!this.termsAccepted()) return;
    const userId = this.auth.user()?.id;
    if (userId) {
      localStorage.setItem(`kr_agreement_${userId}`, 'true');
    }
    this.toast.show('Agreement signed successfully!', 'success');
    this.router.navigate(['/owner'], { queryParams: { tab: 'fleet', action: 'add' } });
  }
}
