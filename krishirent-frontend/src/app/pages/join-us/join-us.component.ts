import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { PlatformStatsService } from '../../services/platform-stats.service';

@Component({
  selector: 'app-join-us',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="join-us-page page-container">
      
      <!-- Hero Section -->
      <section class="join-hero">
        <div class="container-app">
          <div class="hero-content">
            <span class="badge">For Equipment Owners</span>
            <h1 class="hero-title">List Your Tractors & Machinery,<br>Earn Passive Income</h1>
            <p class="hero-subtitle">Transform your idle farming equipment into a secure revenue stream. Join thousands of machine owners across Maharashtra making money every harvest season.</p>
            <button (click)="logoutAndRegisterOwner()" class="btn btn-primary btn-lg banner-btn">List Your Equipment Now</button>
          </div>
        </div>
      </section>

      <!-- Benefits Section -->
      <section class="benefits-section padding-section">
        <div class="container-app">
          <div class="section-header text-center">
            <h2 class="section-title">Why Partner With KrishiRent?</h2>
            <p class="section-desc">We make renting your equipment safe, easy, and highly profitable.</p>
          </div>
          
          <div class="benefits-grid">
            @for (benefit of benefits; track benefit.title) {
              <div class="benefit-card">
                <div class="b-icon">{{ benefit.icon }}</div>
                <h3 class="b-title">{{ benefit.title }}</h3>
                <p class="b-desc">{{ benefit.desc }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- How it Works -->
      <section class="how-it-works padding-section bg-light">
        <div class="container-app">
          <div class="section-header text-center">
            <h2 class="section-title">How It Works</h2>
            <p class="section-desc">Four simple steps to start earning</p>
          </div>
          
          <div class="steps-container">
            @for (step of steps; track step.num; let i = $index) {
              <div class="step-card">
                <div class="step-number">{{ step.num }}</div>
                <h4 class="step-title">{{ step.title }}</h4>
                <p class="step-desc">{{ step.desc }}</p>
              </div>
              @if (i < steps.length - 1) {
                <div class="step-arrow hidden-mobile">➔</div>
              }
            }
          </div>
        </div>
      </section>

      <!-- Reviews -->
      <section class="reviews-section padding-section">
        <div class="container-app">
          <div class="section-header text-center">
            <h2 class="section-title">Success Stories</h2>
          </div>
          <div class="reviews-grid">
            @for (review of reviews; track review.author) {
              <div class="review-card">
                <div class="stars">★★★★★</div>
                <p class="review-text">"{{ review.text }}"</p>
                <div class="author-info">
                  <div class="author-avatar">{{ review.author.charAt(0) }}</div>
                  <div>
                    <div class="author-name">{{ review.author }}</div>
                    <div class="author-label">Equipment Owner • {{ review.location }}</div>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Bottom CTA -->
      <section class="cta-section">
        <div class="container-app">
          <div class="cta-card">
            <div class="cta-left">
              <span class="cta-badge">Join {{ stats.owners() }}+ Owners</span>
              <h2 class="cta-title">Start earning from your idle equipment today</h2>
              <p class="cta-desc">List your first machine in under 5 minutes. No upfront cost, no commitment — cancel anytime.</p>
              <button (click)="logoutAndRegisterOwner()" class="btn btn-primary btn-lg cta-btn">Get Started Free →</button>
            </div>
            <div class="cta-stats">
              <div class="cta-stat">
                <span class="cta-stat-number">₹{{ formatEarning(stats.avgMonthlyEarning()) }}+</span>
                <span class="cta-stat-label">Avg. monthly earning</span>
              </div>
              <div class="cta-stat">
                <span class="cta-stat-number">2 min</span>
                <span class="cta-stat-label">To list equipment</span>
              </div>
              <div class="cta-stat">
                <span class="cta-stat-number">100%</span>
                <span class="cta-stat-label">Secure payments</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      
    </div>
  `,
  styles: [`
    .page-container { min-height: calc(100vh - var(--navbar-height)); }
    .padding-section { padding: 80px 0; }
    .text-center { text-align: center; }
    .bg-light { background: var(--bg-secondary); }
    
    .section-header { margin-bottom: 56px; }
    .section-title { font-size: 32px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; }
    .section-desc { font-size: 16px; color: var(--text-secondary); max-width: 600px; margin: 0 auto; }

    /* Hero */
    .join-hero { 
      padding: 100px 0; 
      background: linear-gradient(135deg, rgba(254,243,199,0.3) 0%, rgba(209,250,229,0.3) 100%);
      border-bottom: 1px solid var(--border);
    }
    .hero-content { max-width: 760px; margin: 0 auto; text-align: center; }
    .badge { display: inline-block; padding: 6px 16px; background: var(--primary-light); color: var(--primary-dark); font-weight: 600; font-size: 13px; border-radius: var(--radius-full); margin-bottom: 24px; }
    .hero-title { font-size: clamp(36px, 5vw, 56px); font-weight: 800; color: var(--text-primary); line-height: 1.15; margin-bottom: 20px; font-family: var(--font-heading); }
    .hero-subtitle { font-size: 18px; color: var(--text-secondary); line-height: 1.7; margin-bottom: 40px; }
    .banner-btn { padding: 16px 32px; font-size: 16px; border-radius: var(--radius-full); box-shadow: 0 8px 24px rgba(245,158,11,0.25); }

    /* Benefits */
    .benefits-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
    .benefit-card { padding: 32px 24px; background: #fff; border: 1px solid var(--border); border-radius: var(--radius-lg); transition: transform 0.2s, box-shadow 0.2s; }
    .benefit-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,0,0,0.06); border-color: var(--primary-light); }
    .b-icon { font-size: 40px; margin-bottom: 20px; }
    .b-title { font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; }
    .b-desc { font-size: 14px; color: var(--text-secondary); line-height: 1.6; }

    /* Steps */
    .steps-container { display: flex; align-items: center; justify-content: space-between; gap: 16px; position: relative; }
    .step-card { flex: 1; text-align: center; position: relative; background: #fff; padding: 32px 24px; border-radius: var(--radius-lg); border: 1px dashed var(--border); box-shadow: var(--shadow-sm); z-index: 2; }
    .step-number { width: 48px; height: 48px; border-radius: 50%; background: var(--primary); color: #fff; font-size: 20px; font-weight: 700; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; box-shadow: 0 4px 12px rgba(245,158,11,0.3); }
    .step-title { font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; }
    .step-desc { font-size: 13px; color: var(--text-secondary); line-height: 1.6; }
    .step-arrow { font-size: 24px; color: var(--text-muted); opacity: 0.5; }

    /* Reviews */
    .reviews-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 32px; }
    .review-card { background: var(--secondary); color: #fff; padding: 40px; border-radius: var(--radius-xl); position: relative; overflow: hidden; }
    .stars { color: var(--primary); font-size: 20px; margin-bottom: 16px; letter-spacing: 2px; }
    .review-text { font-size: 16px; line-height: 1.7; font-style: italic; color: rgba(255,255,255,0.9); margin-bottom: 32px; font-weight: 300; }
    .author-info { display: flex; align-items: center; gap: 16px; }
    .author-avatar { width: 48px; height: 48px; border-radius: 50%; background: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 700; color: var(--primary-dark); }
    .author-name { font-size: 16px; font-weight: 700; }
    .author-label { font-size: 13px; color: rgba(255,255,255,0.6); margin-top: 4px; }

    /* Bottom CTA */
    .cta-section { padding: 80px 0; background: var(--bg-secondary); }
    .cta-card {
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      border-radius: var(--radius-xl); padding: 56px 48px;
      display: flex; align-items: center; gap: 48px;
      position: relative; overflow: hidden;
    }
    .cta-card::before {
      content: ''; position: absolute; top: -80px; right: -80px;
      width: 250px; height: 250px; border-radius: 50%;
      background: radial-gradient(circle, rgba(245,158,11,0.15) 0%, transparent 70%);
    }
    .cta-card::after {
      content: ''; position: absolute; bottom: -60px; left: -40px;
      width: 180px; height: 180px; border-radius: 50%;
      background: radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%);
    }
    .cta-left { flex: 1; position: relative; z-index: 1; }
    .cta-badge { display: inline-block; padding: 6px 14px; background: rgba(245,158,11,0.15); color: var(--primary); font-size: 13px; font-weight: 600; border-radius: var(--radius-full); margin-bottom: 20px; border: 1px solid rgba(245,158,11,0.25); }
    .cta-title { font-size: 28px; font-weight: 800; color: #fff; line-height: 1.3; margin-bottom: 16px; font-family: var(--font-heading); }
    .cta-desc { font-size: 15px; color: rgba(255,255,255,0.6); line-height: 1.6; margin-bottom: 28px; max-width: 440px; }
    .cta-btn { padding: 14px 28px; font-size: 15px; border-radius: var(--radius-full); box-shadow: 0 8px 24px rgba(245,158,11,0.3); }
    .cta-stats { display: flex; flex-direction: column; gap: 24px; position: relative; z-index: 1; padding-left: 48px; border-left: 1px solid rgba(255,255,255,0.1); }
    .cta-stat { text-align: center; }
    .cta-stat-number { display: block; font-size: 28px; font-weight: 800; color: var(--primary); line-height: 1; margin-bottom: 6px; }
    .cta-stat-label { font-size: 13px; color: rgba(255,255,255,0.5); }

    /* Responsive */
    @media (max-width: 1024px) {
      .benefits-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 768px) {
      .steps-container { flex-direction: column; gap: 24px; }
      .step-arrow { display: none; }
      .reviews-grid { grid-template-columns: 1fr; }
      .join-hero { padding: 64px 0; }
      .hero-title { font-size: 32px; }
      .cta-card { flex-direction: column; padding: 40px 28px; gap: 36px; }
      .cta-stats { flex-direction: row; border-left: none; padding-left: 0; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 28px; justify-content: space-around; width: 100%; }
      .cta-title { font-size: 24px; }
    }
  `]
})
export class JoinUsComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  public stats = inject(PlatformStatsService);

  ngOnInit() {
    this.stats.refresh();
  }

  formatEarning(val: number): string {
    if (!val || val === 0) return '0';
    if (val >= 100000) return (val / 100000).toFixed(1).replace(/\.0$/, '') + 'L';
    if (val >= 1000) return (val / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return val.toString();
  }

  logoutAndRegisterOwner() {
    this.auth.logout();
    this.router.navigate(['/auth'], { queryParams: { mode: 'register', role: 'owner' } });
  }

  benefits = [
    { icon: '💸', title: 'Earn Passive Income', desc: 'Monetize machinery that would otherwise sit idle during off-seasons. Our owners make up to ₹50,000 extra per month.' },
    { icon: '🚜', title: 'Increased Utilization', desc: 'Get the most out of your capital investment. Keep your harvesters and tractors running and paying for themselves.' },
    { icon: '🔒', title: 'Secure Payments', desc: 'No more chasing farmers for cash. We collect payments upfront and guarantee timely payouts directly to your bank account.' },
    { icon: '🌍', title: 'Wider Farmer Reach', desc: 'Reach farmers outside your immediate village. We connect you to verified renters across your entire district.' }
  ];

  steps = [
    { num: 1, title: 'Register Account', desc: 'Sign up as an Owner. It takes less than 2 minutes.' },
    { num: 2, title: 'Add Equipment', desc: 'Upload photos, specs, and your hourly rental rate.' },
    { num: 3, title: 'Receive Requests', desc: 'Farmers browse and book your machinery online.' },
    { num: 4, title: 'Earn Money', desc: 'Complete the rental, and get paid securely.' }
  ];

  reviews = [
    { text: 'Before KrishiRent, my harvester was only used for my own 10 acres. Now it works continuously during the season, covering 100+ acres for other farmers. The platform handles all the logistics and payments perfectly.', author: 'Ramesh Gawale', location: 'Pune' },
    { text: 'I bought a new tractor using a loan. Listing it here has practically paid my EMIs for the last two years. The rating system ensures farmers treat my equipment well.', author: 'Vikram Singh', location: 'Aurangabad' }
  ];
}
