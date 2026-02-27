import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { MockDataService } from '../../services/mock-data.service';
import { DISTRICTS, UserRole } from '../../models/equipment.model';
import { PlatformStatsService } from '../../services/platform-stats.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-page">
      <!-- Fixed Back to Home Button -->
      <button class="btn-back-home" (click)="navigateToHome()">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span>Back to Home</span>
      </button>

      <div class="auth-container">
        <!-- Left panel (decorative) -->
        <div class="auth-left">
          <div class="auth-left-content">
            <a (click)="navigateToHome()" class="auth-left-logo" style="cursor: pointer; text-decoration: none;">
              <span>🌾</span>
              <span class="brand">KrishiRent</span>
            </a>
            @if (isLogin()) {
              <h2>Join the Agricultural Revolution</h2>
              <p>Sign in to access Maharashtra's most trusted farm equipment marketplace. Connect with verified machinery owners or rent out your idle tractors simply and securely.</p>
            } @else {
              @if (regRole === 'FARMER') {
                <h2>Why Farmers Trust Us</h2>
                <ul class="auth-benefit-list">
                  <li>Choose from hundreds of 100% verified and vetted equipment owners.</li>
                  <li>Enjoy honest, transparent hourly pricing with absolutely no hidden charges.</li>
                  <li>Complete bookings with safe, encrypted online transactions that protect your capital.</li>
                  <li>Get peace of mind with our dedicated customer support team ready to assist you.</li>
                </ul>
              } @else if (regRole === 'OWNER') {
                <h2>Why List Equipment?</h2>
                <ul class="auth-benefit-list">
                  <li>Earn consistent passive income by monetizing your machinery during idle off-seasons.</li>
                  <li>Maximize the return on your capital investments by keeping them working year-round.</li>
                  <li>Enjoy swift, guaranteed payouts securely and seamlessly deposited into your bank account.</li>
                  <li>Expand your customer base by reaching thousands of verified farmers beyond your local village.</li>
                </ul>
              } @else {
                <h2>Maharashtra's Trusted Farm Equipment Marketplace</h2>
                <p>Connecting farmers to the machinery they need — tractors, harvesters, pumps, and more. Book by the hour, anywhere in Maharashtra.</p>
              }
            }
            <div class="auth-left-stats" style="margin-top: 32px">
              <div class="auth-stat"><strong>{{ stats.farmers() }}+</strong><span>Farmers</span></div>
              <div class="auth-stat"><strong>{{ stats.owners() }}+</strong><span>Owners</span></div>
              <div class="auth-stat"><strong>{{ stats.rentals() }}+</strong><span>Rentals</span></div>
            </div>

            <div class="auth-quote">
              @if (isLogin() || (!isLogin() && !regRole)) {
                <div class="auth-quote-text">
                  "KrishiRent changed our village. We no longer wait weeks for a tractor, and equipment owners make steady income year-round. It is a win-win."
                </div>
                <div class="auth-quote-author">
                  <div class="auth-quote-avatar">M</div>
                  <div>
                    <div class="auth-quote-name">Manish Kadam</div>
                    <div class="auth-quote-role">Agricultural Co-op Leader</div>
                  </div>
                </div>
              } @else if (regRole === 'FARMER') {
                <div class="auth-quote-text">
                  "I found a powerful John Deere harvester within 10 minutes when my old one broke down during peak harvest. Absolute lifesaver."
                </div>
                <div class="auth-quote-author">
                  <div class="auth-quote-avatar">R</div>
                  <div>
                    <div class="auth-quote-name">Rajesh Patil</div>
                    <div class="auth-quote-role">Farmer, Nashik</div>
                  </div>
                </div>
              } @else if (regRole === 'OWNER') {
                <div class="auth-quote-text">
                  "My equipment used to sit idle for months. By listing it here, I have made an extra ₹40,000 this season safely and effortlessly."
                </div>
                <div class="auth-quote-author">
                  <div class="auth-quote-avatar">S</div>
                  <div>
                    <div class="auth-quote-name">Suresh Jadhav</div>
                    <div class="auth-quote-role">Equipment Owner, Pune</div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Right panel (form) -->
        <div class="auth-right">
          <!-- Tabs -->
          <div class="auth-tabs">
            <button class="auth-tab" [class.active]="isLogin()" (click)="switchTab(true)">Sign In</button>
            <button class="auth-tab" [class.active]="!isLogin()" (click)="switchTab(false)">Create Account</button>
          </div>

          <!-- LOGIN FORM -->
          @if (isLogin()) {
            <div class="auth-form">
              <div class="form-intro">
                @if (forgotMode()) {
                  <h3>Login via OTP</h3>
                  <p>Login using your registered mobile number</p>
                } @else if (isAdminMode()) {
                  <h3>Admin Portal</h3>
                  <p>Sign in with your administrative credentials</p>
                } @else {
                  <h3>Welcome back!</h3>
                  <p>Sign in to access your KrishiRent dashboard</p>
                }
              </div>

              @if (!forgotMode()) {
              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" class="form-input" [class.input-error]="loginErrors.email"
                       [(ngModel)]="loginEmail" (blur)="validateLoginEmail()"
                       placeholder="your@email.com" />
                @if (loginErrors.email) {
                  <span class="field-error">{{ loginErrors.email }}</span>
                }
              </div>

              <div class="form-group">
                <label class="form-label">Password</label>
                <div class="input-with-toggle">
                  <input [type]="showPassword() ? 'text' : 'password'"
                         class="form-input" [class.input-error]="loginErrors.password"
                         [(ngModel)]="loginPassword" (blur)="validateLoginPassword()"
                         placeholder="Enter your password" />
                  <button type="button" class="toggle-pw" (click)="showPassword.set(!showPassword())">
                    @if (showPassword()) {
                      <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    } @else {
                      <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    }
                  </button>
                </div>
                @if (loginErrors.password) {
                  <span class="field-error">{{ loginErrors.password }}</span>
                }

                <div style="text-align: right; margin-top: 8px;">
                  <button type="button" class="link-btn" style="color: var(--primary); font-size: 13px; font-weight: 600;" (click)="toggleForgotMode()">Forgot Password?</button>
                </div>
              </div>

              <button class="btn btn-primary btn-block btn-auth" (click)="onLogin()" [disabled]="isLoading()">
                @if (isLoading()) {
                  <span class="spinner"></span> Signing in...
                } @else if (isAdminMode()) {
                  Sign In as Admin →
                } @else {
                  Sign In →
                }
              </button>

              <div class="form-divider"><span>or quick sign in</span></div>
              
              <!-- Role-based Quick Login Cards -->
              <div class="signup-grid">
                <button type="button" class="signup-role-card farmer-card" (click)="demoLogin('FARMER')">
                  <span class="src-icon">👨‍🌾</span>
                  <span class="src-title">Sign in as Farmer</span>
                  <span class="src-sub">Rent equipment</span>
                </button>
                <button type="button" class="signup-role-card owner-card" (click)="demoLogin('OWNER')">
                  <span class="src-icon">🚜</span>
                  <span class="src-title">Sign in as Owner</span>
                  <span class="src-sub">List & earn</span>
                </button>
              </div>
              
              @if (!isAdminMode()) {
                <div style="text-align: center; margin-top: 8px;">
                  <button class="link-btn" style="color: var(--text-muted); font-size: 12px;" (click)="activateAdminMode()">
                    🔑 Sign in as Admin
                  </button>
                </div>
              }
              } @else {
                @if (!otpSent()) {
                  <div class="form-group">
                    <label class="form-label">Registered Mobile Number</label>
                    <input type="tel" class="form-input" [class.input-error]="forgotErrors.phone"
                           [(ngModel)]="forgotPhone" placeholder="e.g. 9876543210" maxlength="10" />
                    @if (forgotErrors.phone) {
                      <span class="field-error">{{ forgotErrors.phone }}</span>
                    }
                  </div>
                } @else {
                  <div class="form-group">
                    <label class="form-label">Enter OTP</label>
                    <input type="text" class="form-input" style="text-align: center; letter-spacing: 0.5em; font-size: 18px; font-weight: bold;" [class.input-error]="forgotErrors.otp"
                           [(ngModel)]="forgotOtp" placeholder="XXXX" maxlength="4" />
                    <p style="font-size: 12px; color: var(--text-muted); text-align: center; margin-top: 8px;">An OTP has been sent to {{ forgotPhone }}</p>
                    @if (forgotErrors.otp) {
                      <span class="field-error">{{ forgotErrors.otp }}</span>
                    }
                  </div>
                }

                <button class="btn btn-primary btn-block btn-auth" (click)="otpSent() ? verifyOtp() : sendOtp()" [disabled]="isLoading()">
                  @if (isLoading()) {
                    <span class="spinner"></span> {{ otpSent() ? 'Verifying...' : 'Sending...' }}
                  } @else {
                    {{ otpSent() ? 'Login with OTP' : 'Send OTP' }}
                  }
                </button>

                <div style="text-align: center; margin-top: 16px;">
                  <button type="button" class="link-btn" style="color: var(--text-muted); font-size: 13px;" (click)="toggleForgotMode()">← Back to Login</button>
                </div>
              }
            </div>
          }

          <!-- REGISTER FORM -->
          @if (!isLogin()) {
            <div class="auth-form">
              <div class="form-intro">
                <h3>Join KrishiRent</h3>
                <p>Create your free account in under a minute</p>
              </div>

              <!-- I am a... (role selection first) -->
              <div class="form-group">
                <label class="form-label">I want to...</label>
                <div class="role-cards">
                  <button type="button" class="role-card"
                          [class.selected]="regRole === 'FARMER'"
                          (click)="regRole = 'FARMER'">
                    <span class="role-emoji">👨‍🌾</span>
                    <span class="role-name">Rent Equipment</span>
                    <span class="role-desc">I'm a farmer looking to rent machinery</span>
                  </button>
                  <button type="button" class="role-card"
                          [class.selected]="regRole === 'OWNER'"
                          (click)="regRole = 'OWNER'">
                    <span class="role-emoji">🚜</span>
                    <span class="role-name">List Equipment</span>
                    <span class="role-desc">I own machinery and want to earn from it</span>
                  </button>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">First Name *</label>
                  <input type="text" class="form-input" [class.input-error]="regErrors.firstName"
                         [(ngModel)]="regFirstName" (blur)="validateField('firstName')"
                         placeholder="Rajesh" />
                  @if (regErrors.firstName) {
                    <span class="field-error">{{ regErrors.firstName }}</span>
                  }
                </div>
                <div class="form-group">
                  <label class="form-label">Last Name *</label>
                  <input type="text" class="form-input" [class.input-error]="regErrors.lastName"
                         [(ngModel)]="regLastName" (blur)="validateField('lastName')"
                         placeholder="Patil" />
                  @if (regErrors.lastName) {
                    <span class="field-error">{{ regErrors.lastName }}</span>
                  }
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Email Address *</label>
                  <input type="email" class="form-input" [class.input-error]="regErrors.email"
                         [(ngModel)]="regEmail" (blur)="validateField('email')"
                         placeholder="your@email.com" />
                  @if (regErrors.email) {
                    <span class="field-error">{{ regErrors.email }}</span>
                  }
                </div>
                <div class="form-group">
                  <label class="form-label">Phone *</label>
                  <input type="tel" class="form-input" [class.input-error]="regErrors.phone"
                         [(ngModel)]="regPhone" (blur)="validateField('phone')"
                         placeholder="9876543210" maxlength="10" />
                  @if (regErrors.phone) {
                    <span class="field-error">{{ regErrors.phone }}</span>
                  }
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">District *</label>
                <select class="form-select" [class.input-error]="regErrors.district"
                        [(ngModel)]="regDistrict" (change)="validateField('district')">
                  <option value="" disabled>Select your district</option>
                  @for (d of districts; track d) {
                    <option [value]="d">{{ d }}</option>
                  }
                </select>
                @if (regErrors.district) {
                  <span class="field-error">{{ regErrors.district }}</span>
                }
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Password *</label>
                  <div class="input-with-toggle">
                    <input [type]="showRegPassword() ? 'text' : 'password'" class="form-input" [class.input-error]="regErrors.password"
                           [(ngModel)]="regPassword" (blur)="validateField('password')"
                           placeholder="Min 8 characters" />
                    <button type="button" class="toggle-pw" (click)="showRegPassword.set(!showRegPassword())">
                      @if (showRegPassword()) {
                        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                      } @else {
                        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      }
                    </button>
                  </div>
                  @if (regErrors.password) {
                    <span class="field-error">{{ regErrors.password }}</span>
                  }
                  @if (!regErrors.password && regPassword) {
                    <div class="password-strength">
                      <div class="strength-bar" [style.width]="getPasswordStrength().width" [style.background]="getPasswordStrength().color"></div>
                    </div>
                    <span class="strength-label" [style.color]="getPasswordStrength().color">{{ getPasswordStrength().label }}</span>
                  }
                </div>
                <div class="form-group">
                  <label class="form-label">Confirm Password *</label>
                  <div class="input-with-toggle">
                    <input [type]="showConfirmPassword() ? 'text' : 'password'" class="form-input" [class.input-error]="regErrors.confirmPassword"
                           [(ngModel)]="regConfirmPassword" (blur)="validateField('confirmPassword')"
                           placeholder="Re-enter password" />
                    <button type="button" class="toggle-pw" (click)="showConfirmPassword.set(!showConfirmPassword())">
                      @if (showConfirmPassword()) {
                        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                      } @else {
                        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      }
                    </button>
                  </div>
                  @if (regErrors.confirmPassword) {
                    <span class="field-error">{{ regErrors.confirmPassword }}</span>
                  }
                </div>
              </div>

              <button class="btn btn-primary btn-block btn-auth" (click)="onRegister()" [disabled]="isLoading()">
                @if (isLoading()) {
                  <span class="spinner"></span> Creating Account...
                } @else {
                  Create Free Account →
                }
              </button>

              <p class="form-switch">Already have an account? <button class="link-btn" (click)="switchTab(true)">Sign in →</button></p>
              
              <div style="text-align: center; margin-top: 16px;">
                <button class="link-btn" style="color: var(--text-muted); font-size: 13px;" (click)="activateAdminMode()">
                  🔑 Sign in as Admin
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-secondary);
      padding: 24px;
    }
    .auth-container {
      display: grid;
      grid-template-columns: 1fr 1fr;
      max-width: 1000px;
      width: 100%;
      min-height: 600px;
      border-radius: var(--radius-xl);
      overflow: hidden;
      box-shadow: var(--shadow-xl);
    }
    /* LEFT */
    .auth-left {
      background: var(--secondary);
      padding: 48px 40px;
      display: flex;
      flex-direction: column;
    }
    .auth-left-content { 
      color: rgba(255,255,255,0.85); 
      display: flex; flex-direction: column; 
      flex: 1; 
      height: 100%;
    }
    .auth-left-logo {
      display: flex; align-items: center; gap: 10px;
      font-size: 20px; margin-bottom: 32px;
    }
    .auth-left-logo .brand {
      font-family: var(--font-heading);
      font-size: 24px; font-weight: 700; color: var(--primary);
    }
    .auth-left-content h2 {
      font-size: 26px; font-weight: 700; color: #fff;
      margin-bottom: 14px; line-height: 1.3;
    }
    .auth-left-content p {
      font-size: 15px; color: rgba(255,255,255,0.6);
      line-height: 1.7; margin-bottom: 32px;
    }
    .auth-benefit-list {
      list-style: none; padding: 0; margin: 0 0 32px 0;
      display: flex; flex-direction: column; gap: 12px;
    }
    .auth-benefit-list li {
      font-size: 15px; color: rgba(255,255,255,0.7);
      line-height: 1.6; display: flex; align-items: flex-start; gap: 8px;
    }
    .auth-benefit-list li::before {
      content: '✓'; color: var(--primary); font-weight: 800;
    }
    .auth-benefit-list strong { color: #fff; }

    .auth-left-stats {
      display: flex; gap: 32px; margin-bottom: 36px;
    }
    .auth-stat { display: flex; flex-direction: column; }
    .auth-stat strong { font-size: 32px; font-weight: 800; color: var(--primary); letter-spacing: -0.5px; }
    .auth-stat span { font-size: 14px; color: rgba(255,255,255,0.6); margin-top: 4px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
    .demo-heading { font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
    .auth-left-accounts { display: flex; flex-direction: column; gap: 6px; }
    .demo-account {
      display: flex; align-items: center; gap: 8px;
      padding: 8px 10px; border-radius: var(--radius-sm);
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
      cursor: pointer; transition: all 0.2s;
    }
    .demo-account:hover { background: rgba(255,255,255,0.1); }
    .demo-role { font-size: 11px; font-weight: 600; color: var(--primary); background: rgba(245,158,11,0.15); padding: 2px 6px; border-radius: 4px; }
    .demo-email { font-size: 12px; color: rgba(255,255,255,0.6); }

    .auth-quote {
      margin-top: auto;
      padding-top: 40px;
      border-top: 1px solid rgba(255,255,255,0.1);
    }
    .auth-quote-text {
      font-size: 15px; font-style: italic; color: rgba(255,255,255,0.8);
      line-height: 1.6; margin-bottom: 20px; font-weight: 300;
    }
    .auth-quote-author {
      display: flex; align-items: center; gap: 12px;
    }
    .auth-quote-avatar {
      width: 40px; height: 40px; border-radius: 50%;
      background: rgba(245,158,11,0.15); color: var(--primary);
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; font-weight: 700;
    }
    .auth-quote-name { font-size: 14px; font-weight: 600; color: #fff; }
    .auth-quote-role { font-size: 12px; color: rgba(255,255,255,0.5); margin-top: 2px; }

    /* RIGHT */
    .auth-right {
      background: var(--bg-primary);
      padding: 40px;
      overflow-y: auto;
    }
    .auth-tabs {
      display: flex;
      gap: 0;
      border-bottom: 2px solid var(--border);
      margin-bottom: 32px;
    }
    .auth-tab {
      flex: 1; padding: 12px 16px;
      font-size: 15px; font-weight: 600;
      color: var(--text-muted);
      background: none; border: none;
      border-bottom: 2px solid transparent;
      margin-bottom: -2px;
      cursor: pointer; transition: all 0.2s;
    }
    .auth-tab.active { color: var(--primary-dark); border-bottom-color: var(--primary); }
    .auth-form { display: flex; flex-direction: column; gap: 20px; }
    .form-intro h3 { font-size: 22px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
    .form-intro p { font-size: 14px; color: var(--text-muted); }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .input-with-toggle { position: relative; }
    .input-with-toggle .form-input { padding-right: 44px; }
    .toggle-pw {
      position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer; font-size: 16px; padding: 0;
    }
    .btn-auth { padding: 14px; font-size: 15px; font-weight: 700; border-radius: var(--radius-md); }
    .btn-auth:disabled { opacity: 0.5; cursor: not-allowed; }
    .form-divider {
      display: flex; align-items: center; gap: 12px; color: var(--text-muted); font-size: 13px;
    }
    .form-divider::before, .form-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
    .form-switch { font-size: 14px; color: var(--text-muted); text-align: center; }
    .link-btn { background: none; border: none; color: var(--primary-dark); font-weight: 600; cursor: pointer; font-size: 14px; }
    .link-btn:hover { text-decoration: underline; }
    /* Role cards */
    .role-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .role-card {
      display: flex; flex-direction: column; align-items: center; gap: 6px;
      padding: 20px 16px; border: 2px solid var(--border); border-radius: var(--radius-lg);
      background: var(--bg-secondary); cursor: pointer; transition: all 0.2s; text-align: center;
    }
    .role-card:hover { border-color: var(--primary); }
    .role-card.selected { border-color: var(--primary); background: var(--primary-light); }
    .role-emoji { font-size: 28px; }
    .role-name { font-size: 14px; font-weight: 700; color: var(--text-primary); }
    .role-desc { font-size: 12px; color: var(--text-muted); line-height: 1.4; }
    /* Spinner */
    .spinner {
      display: inline-block; width: 16px; height: 16px;
      border: 2px solid rgba(0,0,0,0.2); border-top-color: #000;
      border-radius: 50%; animation: spin 0.6s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Back to Home floating button */
    .btn-back-home {
      position: fixed;
      top: 20px;
      left: 20px;
      z-index: 100;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 50px;
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(0, 0, 0, 0.05);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      color: var(--text-primary);
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
    }
    .btn-back-home svg {
      transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
    }
    .btn-back-home:hover {
      transform: translateX(-2px);
      background: rgba(255, 255, 255, 0.95);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
      border-color: rgba(0, 0, 0, 0.1);
    }
    .btn-back-home:hover svg {
      transform: translateX(-3px);
    }

    /* Signup Role Grid in Login Form */
    .signup-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 4px;
    }
    .signup-role-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px 12px;
      background: var(--bg-secondary);
      border: 2px solid var(--border);
      border-radius: var(--radius-lg);
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
    }
    .signup-role-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.06);
    }
    .farmer-card:hover {
      border-color: #16a34a;
      background: #f0fdf4;
    }
    .owner-card:hover {
      border-color: var(--primary);
      background: var(--primary-light);
    }
    .src-icon { font-size: 24px; margin-bottom: 6px; }
    .src-title { font-size: 13px; font-weight: 700; color: var(--text-primary); }
    .src-sub { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

    /* Validation styles */
    .input-error {
      border-color: #ef4444 !important;
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1) !important;
    }
    .field-error {
      display: block;
      font-size: 12px;
      color: #ef4444;
      margin-top: 4px;
      font-weight: 500;
      line-height: 1.4;
    }
    .password-strength {
      width: 100%;
      height: 4px;
      background: var(--border);
      border-radius: 2px;
      margin-top: 8px;
      overflow: hidden;
    }
    .strength-bar {
      height: 100%;
      border-radius: 2px;
      transition: width 0.3s, background 0.3s;
    }
    .strength-label {
      font-size: 11px;
      font-weight: 600;
      margin-top: 4px;
      display: block;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .auth-container { grid-template-columns: 1fr; }
      .auth-left { display: none; }
      .auth-right { border-radius: var(--radius-xl); padding: 32px 24px; }
      .form-row { grid-template-columns: 1fr; }
      .btn-back-home {
        top: 16px; left: 16px;
        padding: 8px 14px;
        font-size: 13px;
      }
      .signup-grid { gap: 8px; }
    }
  `]
})
export class AuthComponent implements OnInit {
  isLogin = signal(true);
  isAdminMode = signal(false);
  isLoading = signal(false);
  showPassword = signal(false);
  showRegPassword = signal(false);
  showConfirmPassword = signal(false);

  forgotMode = signal(false);
  otpSent = signal(false);
  generatedOtp = signal('');
  foundUser = signal<any>(null);
  forgotPhone = '';
  forgotOtp = '';
  forgotErrors: { phone: string; otp: string } = { phone: '', otp: '' };

  // Stats are handled by PlatformStatsService

  loginEmail = '';
  loginPassword = '';
  loginErrors: { email: string; password: string } = { email: '', password: '' };

  regFirstName = '';
  regLastName = '';
  regEmail = '';
  regPhone = '';
  regPassword = '';
  regConfirmPassword = '';
  regRole: UserRole | '' = '';
  regDistrict = '';
  regErrors: { firstName: string; lastName: string; email: string; phone: string; district: string; password: string; confirmPassword: string } = { firstName: '', lastName: '', email: '', phone: '', district: '', password: '', confirmPassword: '' };

  districts = DISTRICTS;

  private emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  private nameRegex = /^[a-zA-Z\s'-]+$/;
  private phoneRegex = /^[0-9]{10}$/;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private api: ApiService,
    private auth: AuthService,
    private toast: ToastService,
    private mockData: MockDataService,
    public stats: PlatformStatsService
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['mode'] === 'register') this.isLogin.set(false);
      if (params['role'] === 'owner') this.regRole = 'OWNER';
    });

    this.stats.refresh();
  }

  navigateToHome() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/']);
      return;
    }
    if (this.auth.hasRole('OWNER')) {
      const userId = this.auth.user()?.id;
      const agreementSigned = userId ? localStorage.getItem(`kr_agreement_${userId}`) === 'true' : false;
      if (!agreementSigned) {
        this.router.navigate(['/owner/agreement']);
      } else {
        this.router.navigate(['/owner']);
      }
    } else if (this.auth.hasRole('FARMER')) {
      this.router.navigate(['/']);
    } else if (this.auth.hasRole('ADMIN')) {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/']);
    }
  }

  switchTab(login: boolean) {
    this.isLogin.set(login);
    this.isAdminMode.set(false);
    this.forgotMode.set(false);
    this.otpSent.set(false);
    this.loginErrors = { email: '', password: '' };
    this.regErrors = { firstName: '', lastName: '', email: '', phone: '', district: '', password: '', confirmPassword: '' };
    this.forgotErrors = { phone: '', otp: '' };
  }

  activateAdminMode() {
    this.switchTab(true);
    this.isAdminMode.set(true);
  }

  signupAs(role: UserRole) {
    this.switchTab(false);
    this.regRole = role;
  }

  demoLogin(role: string) {
    if (role === 'FARMER') {
      this.loginEmail = 'rajesh@demo.com';
      this.loginPassword = 'password';
      this.onLogin();
    } else if (role === 'OWNER') {
      this.loginEmail = 'fleet@demo.com';
      this.loginPassword = 'password';
      this.onLogin();
    }
  }

  // ========== LOGIN VALIDATION ==========
  validateLoginEmail(): boolean {
    if (!this.loginEmail.trim()) {
      this.loginErrors.email = 'Email address is required.';
      return false;
    }
    if (!this.emailRegex.test(this.loginEmail.trim())) {
      this.loginErrors.email = 'Please enter a valid email address.';
      return false;
    }
    this.loginErrors.email = '';
    return true;
  }

  validateLoginPassword(): boolean {
    if (!this.loginPassword) {
      this.loginErrors.password = 'Password is required.';
      return false;
    }
    if (this.loginPassword.length < 6) {
      this.loginErrors.password = 'Password must be at least 6 characters.';
      return false;
    }
    this.loginErrors.password = '';
    return true;
  }

  onLogin() {
    const emailOk = this.validateLoginEmail();
    const passOk = this.validateLoginPassword();
    if (!emailOk || !passOk) {
      this.toast.show('Please fix the errors below.', 'error');
      return;
    }
    this.isLoading.set(true);

    this.api.loginUser({ email: this.loginEmail.trim(), password: this.loginPassword }).subscribe(user => {
      this.isLoading.set(false);
      if (user && !((user as any).__apiError) && user.id && user.role) {
        this.auth.login(user);
        this.toast.show('Welcome back, ' + user.fullName + '! 👋', 'success');
        this.navigateByRole(user.role as UserRole);
      } else {
        const demo = this.mockData.getUserByEmailAndPassword(this.loginEmail.trim(), this.loginPassword.trim());
        if (demo) {
          this.auth.login(demo);
          this.toast.show('Welcome back, ' + demo.fullName + '! (demo mode)', 'success');
          this.navigateByRole(demo.role as UserRole);
        } else {
          const errorMsg = (user as any)?.__errorMessage || 'Invalid email or password.';
          this.toast.show(errorMsg + ' Try the demo accounts above.', 'error');
        }
      }
    });
  }

  toggleForgotMode() {
    this.forgotMode.set(!this.forgotMode());
    this.otpSent.set(false);
    this.forgotPhone = '';
    this.forgotOtp = '';
    this.forgotErrors = { phone: '', otp: '' };
  }

  sendOtp() {
    if (!this.forgotPhone || !this.phoneRegex.test(this.forgotPhone.trim())) {
      this.forgotErrors.phone = 'Valid 10-digit mobile number is required.';
      return;
    }
    this.forgotErrors.phone = '';
    this.isLoading.set(true);

    this.api.getAllUsers().subscribe(users => {
      this.isLoading.set(false);
      const user = (users || []).find((u: any) => u.phone === this.forgotPhone.trim());

      if (user) {
        this.foundUser.set(user);
        this.otpSent.set(true);
        const mockOtp = Math.floor(1000 + Math.random() * 9000).toString();
        this.generatedOtp.set(mockOtp);
        this.toast.show(`Mock OTP Sent to ${this.forgotPhone}: ${mockOtp}`, 'info');
      } else {
        this.forgotErrors.phone = 'No account found with this mobile number.';
        this.toast.show('No account found with this mobile number.', 'error');
      }
    });
  }

  verifyOtp() {
    if (!this.forgotOtp) {
      this.forgotErrors.otp = 'Please enter the OTP.';
      return;
    }
    if (this.forgotOtp !== this.generatedOtp()) {
      this.forgotErrors.otp = 'Invalid OTP. Please try again.';
      return;
    }
    this.forgotErrors.otp = '';

    const user = this.foundUser();
    this.auth.login(user);
    this.toast.show(`Welcome back, ${user.fullName}!`, 'success');
    this.navigateByRole(user.role as UserRole);
  }

  // ========== REGISTRATION VALIDATION ==========
  validateField(field: string): boolean {
    switch (field) {
      case 'firstName': {
        const v = this.regFirstName.trim();
        if (!v) { this.regErrors['firstName'] = 'First name is required.'; return false; }
        if (v.length < 2) { this.regErrors['firstName'] = 'First name must be at least 2 characters.'; return false; }
        if (v.length > 30) { this.regErrors['firstName'] = 'First name cannot exceed 30 characters.'; return false; }
        if (!this.nameRegex.test(v)) { this.regErrors['firstName'] = 'First name can only contain letters, spaces, hyphens, and apostrophes.'; return false; }
        if (this.regLastName.trim() && v.toLowerCase() === this.regLastName.trim().toLowerCase()) { this.regErrors['firstName'] = 'First and last name cannot be same.'; return false; }
        this.regErrors['firstName'] = '';
        return true;
      }
      case 'lastName': {
        const v = this.regLastName.trim();
        if (!v) { this.regErrors['lastName'] = 'Last name is required.'; return false; }
        if (v.length < 2) { this.regErrors['lastName'] = 'Last name must be at least 2 characters.'; return false; }
        if (v.length > 30) { this.regErrors['lastName'] = 'Last name cannot exceed 30 characters.'; return false; }
        if (!this.nameRegex.test(v)) { this.regErrors['lastName'] = 'Last name can only contain letters, spaces, hyphens, and apostrophes.'; return false; }
        if (this.regFirstName.trim() && v.toLowerCase() === this.regFirstName.trim().toLowerCase()) { this.regErrors['lastName'] = 'First and last name cannot be same.'; return false; }
        this.regErrors['lastName'] = '';
        return true;
      }
      case 'email': {
        const v = this.regEmail.trim();
        if (!v) { this.regErrors['email'] = 'Email address is required.'; return false; }
        if (!this.emailRegex.test(v)) { this.regErrors['email'] = 'Please enter a valid email (e.g. name@example.com).'; return false; }
        this.regErrors['email'] = '';
        return true;
      }
      case 'phone': {
        const v = this.regPhone.trim();
        if (!v) { this.regErrors['phone'] = 'Phone number is required.'; return false; }
        if (!this.phoneRegex.test(v)) { this.regErrors['phone'] = 'Phone must be exactly 10 digits (numbers only).'; return false; }
        if (!/^[6-9]/.test(v)) { this.regErrors['phone'] = 'Phone number must start with 6, 7, 8, or 9.'; return false; }
        this.regErrors['phone'] = '';
        return true;
      }
      case 'district': {
        if (!this.regDistrict) { this.regErrors['district'] = 'Please select your district.'; return false; }
        this.regErrors['district'] = '';
        return true;
      }
      case 'password': {
        const v = this.regPassword;
        if (!v) { this.regErrors['password'] = 'Password is required.'; return false; }
        if (v.length < 8) { this.regErrors['password'] = 'Password must be at least 8 characters.'; return false; }
        if (v.length > 64) { this.regErrors['password'] = 'Password cannot exceed 64 characters.'; return false; }
        if (!/[A-Z]/.test(v)) { this.regErrors['password'] = 'Password must contain at least one uppercase letter.'; return false; }
        if (!/[a-z]/.test(v)) { this.regErrors['password'] = 'Password must contain at least one lowercase letter.'; return false; }
        if (!/[0-9]/.test(v)) { this.regErrors['password'] = 'Password must contain at least one number.'; return false; }
        this.regErrors['password'] = '';
        // Re-validate confirm if it has been filled
        if (this.regConfirmPassword) this.validateField('confirmPassword');
        return true;
      }
      case 'confirmPassword': {
        if (!this.regConfirmPassword) { this.regErrors['confirmPassword'] = 'Please confirm your password.'; return false; }
        if (this.regConfirmPassword !== this.regPassword) { this.regErrors['confirmPassword'] = 'Passwords do not match.'; return false; }
        this.regErrors['confirmPassword'] = '';
        return true;
      }
      default:
        return true;
    }
  }

  getPasswordStrength(): { width: string; color: string; label: string } {
    const p = this.regPassword;
    let score = 0;
    if (p.length >= 8) score++;
    if (p.length >= 12) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[a-z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^a-zA-Z0-9]/.test(p)) score++;

    if (score <= 2) return { width: '25%', color: '#ef4444', label: 'Weak' };
    if (score <= 3) return { width: '50%', color: '#f59e0b', label: 'Fair' };
    if (score <= 4) return { width: '75%', color: '#3b82f6', label: 'Good' };
    return { width: '100%', color: '#22c55e', label: 'Strong' };
  }

  onRegister() {
    if (!this.regRole) { this.toast.show('Please select a role — Farmer or Equipment Owner.', 'error'); return; }

    // Validate all fields
    const fields = ['firstName', 'lastName', 'email', 'phone', 'district', 'password', 'confirmPassword'];
    let allValid = true;
    for (const f of fields) {
      if (!this.validateField(f)) allValid = false;
    }
    if (!allValid) {
      this.toast.show('Please fix the errors in the form.', 'error');
      return;
    }

    const fullName = this.regFirstName.trim() + ' ' + this.regLastName.trim();

    this.isLoading.set(true);
    this.api.registerUser({
      fullName, email: this.regEmail.trim(), phone: this.regPhone.trim(),
      password: this.regPassword, role: this.regRole, district: this.regDistrict
    }).subscribe(user => {
      this.isLoading.set(false);
      if (user && !((user as any).__apiError) && user.id && user.role) {
        this.auth.login(user);
        this.toast.show('Account created! Welcome to KrishiRent 🎉', 'success');

        // Update real-time global statistical tracking
        if (user.role === 'OWNER') this.stats.incrementOwner();
        else if (user.role === 'FARMER') this.stats.incrementFarmer();

        if (user.role === 'OWNER') {
          // If return URL exists, prioritize it. Otherwise generic dashboard routing.
          const returnUrl = this.route.snapshot.queryParams['returnUrl'];
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.router.navigate(['/']);
          }
        } else {
          this.navigateByRole(user.role as UserRole);
        }
      } else {
        const errorMsg = (user as any)?.__errorMessage;
        if (this.api.serverOffline()) {
          this.toast.show('Registration failed: Backend services are currently offline.', 'error');
        } else {
          this.toast.show(errorMsg || 'Registration failed. Email may already be in use.', 'error');
        }
      }
    });
  }

  private navigateByRole(role: UserRole) {
    let returnUrl = this.route.snapshot.queryParams['returnUrl'];

    // Default route assignments
    const defaultRoutes: Record<string, string> = { FARMER: '/equipment', OWNER: '/owner', ADMIN: '/admin' };
    const targetUrl = returnUrl || defaultRoutes[role] || '/';

    // If a specific return URL was provided, prioritize going back to where they were!
    if (returnUrl) {
      this.router.navigateByUrl(targetUrl);
      return;
    }

    // Default basic routing
    this.router.navigate([targetUrl]);
  }
}
