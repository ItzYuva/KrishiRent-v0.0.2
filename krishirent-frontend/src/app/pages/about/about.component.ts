import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlatformStatsService } from '../../services/platform-stats.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="about-page">
      
      <!-- Hero -->
      <section class="about-hero">
        <div class="container-app text-center">
          <span class="hero-badge">About KrishiRent</span>
          <h1 class="hero-title">Empowering Farmers</h1>
          <p class="hero-subtitle">We bridge the gap between machinery owners and local farmers, making modern agricultural equipment accessible and affordable across Mumbai and Maharashtra.</p>
        </div>
      </section>

      <!-- Mission Section -->
      <section class="mission-section padding-section">
        <div class="container-app">
          <div class="layout-split">
            <div class="split-text">
              <h2 class="section-title">What is KrishiRent?</h2>
              <p class="body-text">KrishiRent is Maharashtra's leading agricultural equipment rental platform, built to solve the modern farmer's biggest challenge: <strong>capital</strong>.</p>
              <p class="body-text">We connect machine owners who have underutilized tractors, harvesters, and pumps with local farmers who need them. Our mission is to democratize farming technology so that anyone — regardless of land size — has access to the best machinery without the crippling debt of ownership.</p>
              <div class="mission-stats">
                <div class="mini-stat">
                  <span class="mini-stat-num">{{ activeDistricts.length }}</span>
                  <span class="mini-stat-label">Districts Active</span>
                </div>
                <div class="mini-stat">
                  <span class="mini-stat-num">{{ stats.equipment() }}+</span>
                  <span class="mini-stat-label">Equipment Listed</span>
                </div>
                <div class="mini-stat">
                  <span class="mini-stat-num">{{ stats.farmers() }}+</span>
                  <span class="mini-stat-label">Farmers Served</span>
                </div>
              </div>
            </div>
            <div class="split-visual">
              <div class="district-map-card">
                <h4 class="map-title">🗺️ Our Operational Districts</h4>
                <p class="map-subtitle">Currently serving across the Mumbai Metropolitan Region & Western Maharashtra</p>
                <div class="district-grid">
                  @for (d of activeDistricts; track d) {
                    <div class="district-chip">
                      <span class="chip-dot"></span>
                      {{ d }}
                    </div>
                  }
                </div>
                <div class="map-footer">
                  <span class="expanding-badge">🚀 Expanding to Vidarbha & Marathwada soon</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- What we Provide -->
      <section class="provide-section padding-section bg-light">
        <div class="container-app">
          <div class="section-header text-center">
            <h2 class="section-title">What We Provide</h2>
            <p class="section-desc">Everything a farmer needs, without the debt of ownership</p>
          </div>
          
          <div class="provide-grid">
            <div class="provide-card">
              <div class="p-icon">🚜</div>
              <h3 class="p-title">Complete Equipment Access</h3>
              <p class="p-desc">From massive combine harvesters down to simple drip irrigation kits. If it's used on a farm, you can rent it on KrishiRent instantly.</p>
            </div>
            <div class="provide-card">
              <div class="p-icon">💰</div>
              <h3 class="p-title">Affordable Farming</h3>
              <p class="p-desc">Pay only for the hours you use. Our transparent per-hour billing ensures even the smallest margins maximize profits.</p>
            </div>
            <div class="provide-card">
              <div class="p-icon">📍</div>
              <h3 class="p-title">Local Availability</h3>
              <p class="p-desc">Operating across {{ activeDistricts.length }} districts in Mumbai & Maharashtra, ensuring fast delivery with minimal transit delays.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- How it Works Flow -->
      <section class="flow-section padding-section">
        <div class="container-app">
          <div class="section-header text-center">
            <h2 class="section-title">How KrishiRent Works</h2>
            <p class="section-desc">Three simple steps from need to harvest</p>
          </div>
          
          <div class="visual-flow">
            <div class="flow-step">
              <div class="flow-circle">1</div>
              <h4>Search</h4>
              <p>Find the equipment you need from nearby owners in your district.</p>
            </div>
            <div class="flow-line"></div>
            <div class="flow-step">
              <div class="flow-circle">2</div>
              <h4>Book Online</h4>
              <p>Select hours, verify availability, and make a secure payment.</p>
            </div>
            <div class="flow-line"></div>
            <div class="flow-step">
              <div class="flow-circle">3</div>
              <h4>Farm Seamlessly</h4>
              <p>The owner delivers the machinery for your required window.</p>
            </div>
          </div>
        </div>
      </section>
      
    </div>
  `,
  styles: [`
    .about-page { min-height: calc(100vh - var(--navbar-height)); }
    .padding-section { padding: 80px 0; }
    .text-center { text-align: center; }
    .bg-light { background: var(--bg-secondary); }
    
    .section-header { margin-bottom: 56px; }
    .section-title { font-size: 32px; font-weight: 700; color: var(--text-primary); margin-bottom: 16px; line-height: 1.2; }
    .section-desc { font-size: 16px; color: var(--text-secondary); max-width: 560px; margin: 0 auto; line-height: 1.6; }

    /* Hero */
    .about-hero { padding: 80px 0 60px; background: var(--secondary); color: #fff; }
    .hero-badge { display: inline-block; padding: 6px 16px; background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.8); font-weight: 600; font-size: 13px; border-radius: var(--radius-full); margin-bottom: 24px; border: 1px solid rgba(255,255,255,0.15); }
    .hero-title { font-size: 44px; font-weight: 800; margin-bottom: 20px; font-family: var(--font-heading); color: #fff; }
    .hero-subtitle { font-size: 17px; color: rgba(255,255,255,0.65); max-width: 640px; margin: 0 auto; line-height: 1.7; }

    /* Mission Split */
    .layout-split { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: start; }
    .body-text { font-size: 15px; color: var(--text-secondary); line-height: 1.8; margin-bottom: 20px; }
    .body-text strong { color: var(--text-primary); }

    .mission-stats { display: flex; gap: 32px; margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--border); }
    .mini-stat { display: flex; flex-direction: column; }
    .mini-stat-num { font-size: 28px; font-weight: 800; color: var(--primary-dark); line-height: 1; }
    .mini-stat-label { font-size: 13px; color: var(--text-muted); margin-top: 6px; font-weight: 500; }

    /* District Map Card */
    .district-map-card {
      background: #fff; border: 1px solid var(--border); border-radius: var(--radius-xl);
      padding: 32px; box-shadow: 0 8px 32px rgba(0,0,0,0.06);
    }
    .map-title { font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px; }
    .map-subtitle { font-size: 13px; color: var(--text-muted); margin-bottom: 24px; line-height: 1.5; }
    .district-grid { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .district-chip {
      display: flex; align-items: center; gap: 8px;
      padding: 8px 14px; background: var(--bg-secondary); border: 1px solid var(--border);
      border-radius: var(--radius-full); font-size: 13px; font-weight: 500; color: var(--text-primary);
      transition: all 0.2s;
    }
    .district-chip:hover { border-color: var(--primary); background: var(--primary-light); }
    .chip-dot { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; flex-shrink: 0; box-shadow: 0 0 6px rgba(34,197,94,0.4); }
    .map-footer { padding-top: 20px; border-top: 1px dashed var(--border); }
    .expanding-badge {
      display: inline-block; padding: 8px 16px; background: linear-gradient(135deg, #FEF3C7, #FDE68A);
      color: var(--primary-dark); font-size: 13px; font-weight: 600; border-radius: var(--radius-full);
    }

    /* Provide Grid */
    .provide-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; }
    .provide-card { background: #fff; padding: 40px; border-radius: var(--radius-xl); text-align: center; border: 1px solid var(--border); transition: transform 0.2s; }
    .provide-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,0,0,0.05); }
    .p-icon { font-size: 48px; margin-bottom: 24px; }
    .p-title { font-size: 20px; font-weight: 700; color: var(--text-primary); margin-bottom: 16px; }
    .p-desc { font-size: 15px; color: var(--text-secondary); line-height: 1.7; }

    /* Visual Flow */
    .visual-flow { display: flex; align-items: flex-start; justify-content: space-between; max-width: 800px; margin: 0 auto; }
    .flow-step { flex: 1; text-align: center; display: flex; flex-direction: column; align-items: center; position: relative; z-index: 2; padding: 0 16px; }
    .flow-circle { width: 64px; height: 64px; border-radius: 50%; background: #fff; border: 2px solid var(--primary); color: var(--primary-dark); font-size: 24px; font-weight: 800; display: flex; align-items: center; justify-content: center; margin-bottom: 24px; box-shadow: 0 8px 16px rgba(245,158,11,0.15); }
    .flow-step h4 { font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; }
    .flow-step p { font-size: 14px; color: var(--text-secondary); line-height: 1.6; }
    .flow-line { flex: 1; height: 2px; background: var(--border); margin-top: 32px; position: relative; min-width: 40px; }
    .flow-line::after { content: ''; position: absolute; right: 0; top: -4px; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 8px solid var(--border); }

    /* Responsive */
    @media (max-width: 1024px) {
      .layout-split { grid-template-columns: 1fr; gap: 48px; }
    }
    @media (max-width: 768px) {
      .provide-grid { grid-template-columns: 1fr; }
      .visual-flow { flex-direction: column; gap: 40px; }
      .flow-line { display: none; }
      .hero-title { font-size: 32px; }
      .mission-stats { flex-wrap: wrap; gap: 24px; }
    }
  `]
})
export class AboutComponent implements OnInit {
  public stats = inject(PlatformStatsService);

  activeDistricts = [
    'Mumbai', 'Thane', 'Pune', 'Nashik', 'Kolhapur',
    'Satara', 'Sangli', 'Solapur', 'Raigad', 'Palghar',
    'Ahmednagar', 'Ratnagiri', 'Sindhudurg', 'Navi Mumbai'
  ];

  ngOnInit() {
    this.stats.refresh();
  }
}
