import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="contact-page page-container">
      
      <!-- Hero -->
      <section class="contact-hero">
        <div class="container-app text-center">
          <h1 class="hero-title">Get In Touch</h1>
          <p class="hero-subtitle">Have questions about renting equipment or listing your machinery? Our team is here to help you every step of the way.</p>
        </div>
      </section>

      <!-- Contact Content -->
      <section class="contact-content padding-section">
        <div class="container-app layout-split">
          
          <!-- Company Info -->
          <div class="info-section">
            <h2 class="section-title">Contact Information</h2>
            <p class="section-desc">Reach out to us via email, phone, or visit our office in Mumbai. We aim to respond to all inquiries within 24 hours.</p>
            
            <div class="info-card">
              <div class="info-item">
                <div class="i-icon">📧</div>
                <div>
                  <h4 class="i-title">Email Us</h4>
                  <p class="i-text">support&#64;krishirent.in</p>
                  <p class="i-text text-sm">sales&#64;krishirent.in</p>
                </div>
              </div>
              <div class="info-item">
                <div class="i-icon">📞</div>
                <div>
                  <h4 class="i-title">Call Us</h4>
                  <p class="i-text">+91 98765 43210</p>
                  <p class="i-text text-sm">Mon - Sat, 9:00 AM to 6:00 PM</p>
                </div>
              </div>
              <div class="info-item">
                <div class="i-icon">📍</div>
                <div>
                  <h4 class="i-title">Head Quarters</h4>
                  <p class="i-text">402, Krishi Tower, Andheri East,</p>
                  <p class="i-text">Mumbai, Maharashtra 400069</p>
                </div>
              </div>
            </div>

            <!-- Social Links -->
            <div class="social-links">
              <span class="social-label">Follow Us:</span>
              <a href="#" class="social-icon">In</a>
              <a href="#" class="social-icon">Tw</a>
              <a href="#" class="social-icon">Fb</a>
            </div>
          </div>

          <!-- Contact Form -->
          <div class="form-section">
            @if (submittedSuccessfully) {
              <div class="success-state">
                <div class="success-icon">✅</div>
                <h3 class="success-title">Message Sent Successfully!</h3>
                <p class="success-desc">Thank you for contacting KrishiRent. Our support team has received your message and will get back to you shortly.</p>
                <button class="btn btn-outline" (click)="resetForm()">Send Another Message</button>
              </div>
            } @else {
              <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" class="contact-form">
                <h3 class="form-title">Send us a Message</h3>
                
                <div class="form-group">
                  <label class="form-label">Full Name *</label>
                  <input type="text" formControlName="name" placeholder="E.g. Ramesh Patil" class="form-input" 
                         [class.error]="isInvalid('name')" />
                  @if (isInvalid('name')) {
                    <span class="error-msg">Name is required (min 3 chars)</span>
                  }
                </div>
                
                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label">Email Address *</label>
                    <input type="email" formControlName="email" placeholder="ramesh@example.com" class="form-input"
                           [class.error]="isInvalid('email')" />
                    @if (isInvalid('email')) {
                      <span class="error-msg">Valid email is required</span>
                    }
                  </div>
                  <div class="form-group">
                    <label class="form-label">Phone Number *</label>
                    <input type="tel" formControlName="phone" placeholder="9876543210" class="form-input"
                           maxlength="10"
                           [class.error]="isInvalid('phone')" />
                    @if (isInvalid('phone')) {
                      <span class="error-msg">Valid 10-digit phone required</span>
                    }
                  </div>
                </div>
                
                <div class="form-group">
                  <label class="form-label">Your Message *</label>
                  <textarea formControlName="message" placeholder="How can we help you?" class="form-input textarea" rows="5"
                            [class.error]="isInvalid('message')"></textarea>
                  @if (isInvalid('message')) {
                    <span class="error-msg">Message must be at least 10 characters</span>
                  }
                </div>
                
                <button type="submit" class="btn btn-primary btn-block submit-btn" [disabled]="contactForm.invalid || submitting">
                  {{ submitting ? 'Sending...' : 'Send Message' }}
                </button>
                <p class="form-note">By submitting, you agree to our Privacy Policy and Terms of Service.</p>
              </form>
            }
          </div>

        </div>
      </section>
      
    </div>
  `,
  styles: [`
    .page-container { min-height: calc(100vh - var(--navbar-height)); background: var(--bg-primary); }
    .padding-section { padding: 64px 0 100px; }
    .text-center { text-align: center; }
    .layout-split { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: start; }
    
    .section-title { font-size: 32px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; }
    .section-desc { font-size: 16px; color: var(--text-secondary); margin-bottom: 40px; line-height: 1.7; }

    /* Hero */
    .contact-hero { padding: 80px 0 40px; background: linear-gradient(to right, var(--bg-secondary), #fff); border-bottom: 1px solid var(--border); }
    .hero-title { font-size: 40px; font-weight: 800; margin-bottom: 16px; font-family: var(--font-heading); color: var(--text-primary); }
    .hero-subtitle { font-size: 18px; color: var(--text-secondary); max-width: 680px; margin: 0 auto; line-height: 1.6; }

    /* Info Section */
    .info-card { background: #fff; padding: 32px; border-radius: var(--radius-xl); border: 1px solid var(--border); box-shadow: 0 4px 12px rgba(0,0,0,0.04); margin-bottom: 32px; display: flex; flex-direction: column; gap: 32px; }
    .info-item { display: flex; align-items: flex-start; gap: 20px; }
    .i-icon { font-size: 28px; background: var(--bg-secondary); width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02); }
    .i-title { font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px; }
    .i-text { font-size: 15px; color: var(--text-secondary); margin-bottom: 4px; line-height: 1.5; }
    .text-sm { font-size: 13px; color: var(--text-muted); }
    
    .social-links { display: flex; align-items: center; gap: 16px; margin-left: 8px; }
    .social-label { font-size: 15px; font-weight: 600; color: var(--text-primary); }
    .social-icon { width: 40px; height: 40px; border-radius: 50%; background: var(--bg-secondary); display: flex; align-items: center; justify-content: center; color: var(--primary-dark); font-weight: 700; text-decoration: none; border: 1px solid var(--border); transition: all 0.2s; }
    .social-icon:hover { background: var(--primary); color: #fff; border-color: var(--primary); transform: translateY(-2px); }

    /* Form Section */
    .form-section { background: #fff; padding: 48px 40px; border-radius: var(--radius-xl); box-shadow: 0 16px 48px rgba(0,0,0,0.06); border: 1px solid var(--border); position: relative; }
    .form-title { font-size: 24px; font-weight: 700; color: var(--text-primary); margin-bottom: 32px; border-bottom: 2px solid var(--bg-secondary); padding-bottom: 16px; }
    .contact-form { display: flex; flex-direction: column; gap: 20px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .form-group { display: flex; flex-direction: column; gap: 8px; }
    .form-label { font-size: 14px; font-weight: 600; color: var(--text-primary); }
    .form-input { padding: 14px 16px; border: 1.5px solid var(--border); border-radius: var(--radius-md); font-size: 15px; font-family: var(--font-body); transition: border-color 0.2s, box-shadow 0.2s; background: var(--bg-primary); }
    .form-input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(245,158,11,0.15); background: #fff; }
    .form-input.error { border-color: #ef4444; background: #fef2f2; }
    .textarea { resize: vertical; min-height: 120px; }
    .error-msg { font-size: 12px; color: #ef4444; margin-top: -4px; }
    .submit-btn { padding: 16px; font-size: 16px; border-radius: var(--radius-lg); margin-top: 8px; }
    .form-note { font-size: 12px; color: var(--text-muted); text-align: center; margin-top: 12px; line-height: 1.5; }

    /* Success State */
    .success-state { text-align: center; padding: 60px 20px; }
    .success-icon { font-size: 64px; margin-bottom: 20px; animation: pop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    .success-title { font-size: 24px; font-weight: 700; color: var(--text-primary); margin-bottom: 16px; }
    .success-desc { font-size: 15px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 32px; max-width: 400px; margin-inline: auto; }
    @keyframes pop { 0% { transform: scale(0.8); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }

    /* Responsive */
    @media (max-width: 1024px) {
      .layout-split { grid-template-columns: 1fr; gap: 56px; }
      .form-section { padding: 40px 32px; }
    }
    @media (max-width: 768px) {
      .form-row { grid-template-columns: 1fr; }
      .padding-section { padding: 48px 0; }
      .form-section { padding: 32px 20px; }
    }
  `]
})
export class ContactComponent {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private notif = inject(NotificationService);

  submitting = false;
  submittedSuccessfully = false;

  contactForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
    message: ['', [Validators.required, Validators.minLength(10)]]
  });

  isInvalid(field: string): boolean {
    const control = this.contactForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  onSubmit() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.api.submitContactForm(this.contactForm.value).subscribe({
      next: (res) => {
        this.submitting = false;
        this.submittedSuccessfully = true;
        this.toast.show('Message sent successfully', 'success');

        // Notify Admin
        this.notif.createNotification({
          userId: 1, // Admin ID
          type: 'SYSTEM',
          title: 'New Support Message',
          message: `New message received from ${this.contactForm.value.name}`,
          actionUrl: '/admin',
          actionQueryParams: { tab: 'messages' }
        });
      },
      error: (err) => {
        this.submitting = false;
        this.toast.show('Failed to send message. Please try again.', 'error');
      }
    });
  }

  resetForm() {
    this.submittedSuccessfully = false;
    this.contactForm.reset();
  }
}
