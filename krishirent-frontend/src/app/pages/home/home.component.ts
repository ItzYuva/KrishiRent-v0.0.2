import { Component, OnInit, OnDestroy, signal, computed, inject, ElementRef, AfterViewInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { MockDataService } from '../../services/mock-data.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Equipment, EQUIPMENT_TYPES, CATEGORY_IMAGES } from '../../models/equipment.model';
import { PlatformStatsService } from '../../services/platform-stats.service';
import { SubscriptionService } from '../../services/subscription.service';

const TYPE_ICONS: Record<string, string> = {
  TRACTOR: '🚜', HARVESTER: '🌾', PUMP: '⛽',
  PLOUGH: '⚙️', SEEDER: '🌱', SPRAYER: '💦',
  THRESHER: '🏭', IRRIGATION: '💧'
};

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  TRACTOR: { bg: '#FEF3C7', text: '#B45309' },
  HARVESTER: { bg: '#FEE2E2', text: '#B91C1C' },
  PUMP: { bg: '#DBEAFE', text: '#1D4ED8' },
  PLOUGH: { bg: '#E7E5E4', text: '#57534E' },
  SEEDER: { bg: '#D1FAE5', text: '#065F46' },
  SPRAYER: { bg: '#EDE9FE', text: '#6D28D9' },
  THRESHER: { bg: '#FCE7F3', text: '#9D174D' },
  IRRIGATION: { bg: '#CFFAFE', text: '#0E7490' },
};

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <!-- ======= HERO SECTION ======= -->
    <section class="hero-section">
      <!-- Decorative amber shapes -->
      <div class="hero-shapes" aria-hidden="true">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>

      <div class="container-app">
        <div class="hero-content">
          <div class="hero-badge">
            <span class="badge-dot"></span>
            <span>Maharashtra's #1 Agricultural Equipment Rental</span>
          </div>
          <h1 class="hero-title">
            Rent top quality agricultural<br>
            <span class="text-amber">equipment in Maharashtra</span>
          </h1>
          <p class="hero-subtitle">
            Get equipment for your farm and start your harvest season. Flexible hourly booking with transparent pricing.
          </p>

          <!-- Search Bar -->
          <div class="hero-search-wrapper">
            <div class="hero-search-bar-new">
              <input type="text" [(ngModel)]="searchQuery"
                     placeholder="Search equipment, tractors, harvesters..."
                     class="search-input-new"
                     (keydown.enter)="onSearch()" />
              <button (click)="onSearch()" class="search-btn-new">
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              </button>
            </div>
          </div>

          <!-- Hero badges -->
          <div class="hero-trust-badges">
            <span class="trust-badge">✅ {{ stats.farmers() | number }}+ Farmers Served</span>
            <span class="trust-badge">🚜 {{ stats.rentals() | number }}+ Rentals Completed</span>
            <span class="trust-badge">📍 {{ districtCount() }}+ Districts</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ======= CATEGORIES ROW ======= -->
    <section class="categories-section section-sm">
      <div class="container-app">
        <div class="category-row scrollbar-hide">
          @for (cat of categories(); track cat.value) {
            <a [routerLink]="['/equipment']" [queryParams]="{type: cat.value}"
               class="category-card">
              <div class="cat-icon">{{ cat.icon }}</div>
              <div class="cat-label">{{ cat.label }}</div>
              <div class="cat-count">{{ cat.count }}+ listed</div>
            </a>
          }
        </div>
      </div>
    </section>

    <!-- ======= EQUIPMENT GRID (PAGINATED) ======= -->
    <section class="section" style="background: var(--bg-primary);">
      <div class="container-app">
        <div class="section-header-row">
          <div>
            <h2 class="section-title">{{ auth.hasRole('OWNER') ? 'Browse Equipment from Other Owners' : 'Available Equipment' }}</h2>
            <p class="section-subtitle" style="margin-bottom: 0;">{{ auth.hasRole('OWNER') ? 'See what other owners are listing on the platform' : 'Browse and book farm machinery by the hour' }}</p>
          </div>
          <a routerLink="/equipment" class="btn btn-outline text-sm">View All →</a>
        </div>

        <!-- Filter Pills -->
        <div class="home-filter-bar">
          <button class="filter-pill" [class.active]="homeFilter() === ''" (click)="setHomeFilter('')">All</button>
          @for (cat of categories(); track cat.value) {
            <button class="filter-pill" [class.active]="homeFilter() === cat.value" (click)="setHomeFilter(cat.value)">
              <span class="pill-icon">{{ cat.icon }}</span> {{ cat.label }}
            </button>
          }
        </div>

        <!-- Loading skeleton -->
        @if (loadingEquipment()) {
          <div class="eq-grid">
            @for (s of [1,2,3,4,5,6]; track s) {
              <div class="card" style="overflow:hidden;">
                <div class="skeleton" style="height: 200px; border-radius: 0;"></div>
                <div class="card-body" style="display:flex;flex-direction:column;gap:8px;">
                  <div class="skeleton" style="height:12px;width:60%;"></div>
                  <div class="skeleton" style="height:18px;width:80%;"></div>
                  <div class="skeleton" style="height:12px;width:50%;"></div>
                  <div class="skeleton" style="height:36px;border-radius:8px;margin-top:8px;"></div>
                </div>
              </div>
            }
          </div>
        }

        <!-- Equipment grid -->
        @if (!loadingEquipment()) {
          @if (pagedEquipment().length === 0) {
            <div class="empty-state">
              <div class="empty-icon">🚜</div>
              <h3>No Equipment Found</h3>
              <p>Try adjusting your search filters.</p>
            </div>
          } @else {
            <div class="eq-grid">
              @for (eq of pagedEquipment(); track eq.id) {
                <div class="eq-card" (click)="goToDetail(eq.id)">
                  <!-- Image -->
                  <div class="eq-card-img-placeholder"
                       [style.background]="getCardGradient(eq.type)">
                    <img [src]="getImage(eq)" alt="Preview" style="width: 100%; height: 100%; object-fit: cover;" />
                  </div>

                  <div class="eq-card-body">
                    <span class="eq-card-type-badge"
                          [style.background]="getTypeBg(eq.type)"
                          [style.color]="getTypeColor(eq.type)">
                      {{ eq.type }}
                    </span>
                    @if (subscription.getPlan(eq.ownerId).verifiedBadge) {
                      <span class="verified-badge">✓ Verified</span>
                    }
                    <h3 class="eq-card-name">{{ eq.name }}</h3>
                    <div class="eq-card-location">
                      <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                      {{ eq.location }}, {{ eq.district }}
                    </div>
                    <div class="eq-card-pricing">
                      <span class="eq-card-rate-main">₹{{ eq.hourlyRate | number }}<span class="eq-card-rate-unit">/hr</span></span>
                      <span class="eq-card-sep">•</span>
                      <span class="eq-card-rate-secondary">₹{{ (eq.hourlyRate * 8) | number }}/day</span>
                    </div>
                    @if (auth.hasRole('OWNER') || auth.hasRole('ADMIN')) {
                      <button class="btn btn-outline btn-block book-btn" (click)="$event.stopPropagation(); goToDetail(eq.id)">
                        🔍 View Details
                      </button>
                    } @else {
                      <button class="btn btn-primary btn-block book-btn" (click)="$event.stopPropagation(); goToDetail(eq.id)">
                        Book Now
                      </button>
                    }
                  </div>
                </div>
              }
            </div>

            <!-- Pagination -->
            <div class="pagination-wrap">
              <div class="pagination-info">
                Showing {{ (currentPage()-1) * pageSize + 1 }}–{{ minOf(currentPage() * pageSize, allEquipment().length) }} of {{ allEquipment().length }} equipment
              </div>
              <div class="pagination-controls">
                <button class="pagination-btn" (click)="prevPage()" [disabled]="currentPage() === 1">← Previous</button>
                @for (p of pageNumbers(); track p) {
                  @if (p === -1) {
                    <span class="pagination-btn" style="border:none;cursor:default;">...</span>
                  } @else {
                    <button class="pagination-btn" [class.active]="currentPage() === p" (click)="setPage(p)">{{ p }}</button>
                  }
                }
                <button class="pagination-btn" (click)="nextPage()" [disabled]="currentPage() === totalPages()">Next →</button>
              </div>
            </div>
          }
        }
      </div>
    </section>

    <!-- ======= SUPPLIER CTA (hide for owners and admins) ======= -->
    @if (!auth.hasRole('OWNER') && !auth.hasRole('ADMIN')) {
    <section class="supplier-cta-section">
      <div class="container-app">
        <div class="supplier-cta-card">
          <div class="supplier-cta-text">
            <h2>Do you have agricultural equipment?</h2>
            <p>KrishiRent manages everything — from finding farmers to handling payments. List your equipment today and start earning.</p>
            <div class="supplier-cta-actions">
              @if (!auth.isLoggedIn()) {
                <a routerLink="/auth" [queryParams]="{mode:'register'}" class="btn btn-primary btn-lg">List Your Equipment</a>
              } @else {
                <button (click)="logoutAndRegisterOwner()" class="btn btn-primary btn-lg">Create Owner Account</button>
              }
              <a routerLink="/equipment" class="btn btn-outline-supplier btn-lg">Browse Equipment</a>
            </div>
          </div>
          <div class="supplier-cta-image" aria-hidden="true">
            <span style="font-size: 80px;">🚜</span>
          </div>
        </div>
      </div>
    </section>
    }

    <!-- ======= OWNER COMMUNITY (only for owners) ======= -->
    @if (auth.hasRole('OWNER')) {
    <section class="owner-community-section">
      <div class="container-app">
        <div class="community-card">
          <div class="community-content">
            <div class="community-badge">🤝 Owner Community</div>
            <h2>Building a Community of Equipment Owners</h2>
            <p>Connect with fellow equipment owners across Maharashtra. Share insights about maintenance, pricing strategies, and market demand. Browse other owners' listings to understand market rates and equipment availability in your district.</p>
            <div class="community-features">
              <div class="cf-item">
                <span class="cf-icon">💬</span>
                <div>
                  <strong>Chat with Owners</strong>
                  <span>Click on any equipment and start a conversation with its owner</span>
                </div>
              </div>
              <div class="cf-item">
                <span class="cf-icon">📊</span>
                <div>
                  <strong>Compare Rates</strong>
                  <span>See how other owners price similar equipment in your area</span>
                </div>
              </div>
              <div class="cf-item">
                <span class="cf-icon">🤝</span>
                <div>
                  <strong>Grow Together</strong>
                  <span>Partner with owners for cross-referrals and equipment sharing</span>
                </div>
              </div>
            </div>
          </div>
          <div class="community-visual">
            <div class="cv-emoji">🌾</div>
            <div class="cv-text">Stronger Together</div>
          </div>
        </div>
      </div>
    </section>
    }

    <!-- ======= STATS ======= -->
    <section class="section" style="background: var(--bg-secondary);">
      <div class="container-app">
        <div class="text-center" style="margin-bottom: 48px;">
          <h2 class="section-title">We are experts in farm machinery</h2>
          <p class="section-subtitle" style="margin-bottom:0;">Trusted by thousands of farmers across Maharashtra</p>
        </div>
        <div class="stats-grid">
          <div class="stat-card text-center">
            <div class="stat-emoji">👨‍🌾</div>
            <div class="stat-value">{{ stats.farmers() | number }}+</div>
            <div class="stat-label">Satisfied Farmers</div>
            <div class="stat-desc">Happy customers across Maharashtra</div>
          </div>
          <div class="stat-card text-center">
            <div class="stat-emoji">🚜</div>
            <div class="stat-value">{{ equipmentCount() | number }}+</div>
            <div class="stat-label">Equipment Listed</div>
            <div class="stat-desc">Tractors, harvesters, pumps & more</div>
          </div>
          <div class="stat-card text-center">
            <div class="stat-emoji">📋</div>
            <div class="stat-value">{{ stats.rentals() | number }}+</div>
            <div class="stat-label">Successful Rentals</div>
            <div class="stat-desc">Completed bookings on platform</div>
          </div>
          <div class="stat-card text-center">
            <div class="stat-emoji">📍</div>
            <div class="stat-value">{{ districtCount() }}+</div>
            <div class="stat-label">Districts Covered</div>
            <div class="stat-desc">Across Maharashtra state</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ======= FEATURES ======= -->
    @if (!auth.hasRole('ADMIN')) {
    <section class="section" style="background: var(--bg-primary);">
      <div class="container-app">
        <div class="text-center" style="margin-bottom: 48px;">
          <h2 class="section-title">Why choose KrishiRent?</h2>
        </div>
        <div class="features-grid">
          @for (feat of features; track feat.title) {
            <div class="feature-card">
              <div class="feature-icon">{{ feat.icon }}</div>
              <h3 class="feature-title">{{ feat.title }}</h3>
              <p class="feature-desc">{{ feat.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>
    }

    <!-- ======= TESTIMONIALS ======= -->
    <section class="testimonials-section">
      <div class="container-app">
        <div class="text-center" style="margin-bottom: 48px;">
          <h2 class="section-title" style="color: #fff;">See what our farmers say</h2>
          <p style="color: rgba(255,255,255,0.6); font-size: 16px;">Real reviews from real farmers across Maharashtra</p>
        </div>
        <div class="testimonials-grid">
          @for (t of testimonials; track t.name) {
            <div class="testimonial-card">
              <div class="testimonial-stars">⭐⭐⭐⭐⭐</div>
              <h4 class="testimonial-title">{{ t.title }}</h4>
              <p class="testimonial-text">"{{ t.text }}"</p>
              <div class="testimonial-author">
                <div class="author-avatar">{{ t.name.charAt(0) }}</div>
                <div>
                  <div class="author-name">{{ t.name }}</div>
                  <div class="author-location">{{ t.location }}</div>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ======= FAQ ======= -->
    @if (!auth.hasRole('ADMIN')) {
    <section class="section" style="background: var(--bg-secondary);">
      <div class="container-app">
        <div class="text-center" style="margin-bottom: 48px;">
          <h2 class="section-title">Frequently Asked Questions</h2>
        </div>
        <div class="faq-grid">
          @for (faq of faqs; track faq.q; let i = $index) {
            <div class="faq-item" [class.open]="openFaq() === i" (click)="toggleFaq(i)">
              <div class="faq-q">
                <span>{{ faq.q }}</span>
                <span class="faq-arrow">{{ openFaq() === i ? '▲' : '▼' }}</span>
              </div>
              @if (openFaq() === i) {
                <div class="faq-a">{{ faq.a }}</div>
              }
            </div>
          }
        </div>
      </div>
    </section>
    }
  `,
  styles: [`
    /* ======= HERO ======= */
    .hero-section {
      position: relative;
      background: #fff;
      padding: 72px 0 120px;
      overflow: hidden;
    }
    .hero-shapes { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
    .shape {
      position: absolute;
      border-radius: 50%;
      opacity: 0.12;
    }
    .shape-1 { width: 600px; height: 600px; background: var(--primary); top: -200px; right: -150px; }
    .shape-2 { width: 300px; height: 300px; background: var(--primary); bottom: -100px; right: 200px; opacity: 0.06; }
    .shape-3 { width: 200px; height: 200px; background: var(--secondary); top: 50%; left: -80px; opacity: 0.04; }

    .hero-content { max-width: 700px; position: relative; z-index: 1; }

    .hero-badge {
      display: inline-flex; align-items: center; gap: 8px;
      background: var(--primary-light); color: var(--primary-dark);
      padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600;
      margin-bottom: 20px;
    }
    .badge-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--primary); animation: pulse 2s infinite; }

    .hero-title {
      font-family: var(--font-heading);
      font-size: clamp(32px, 5vw, 52px);
      font-weight: 700;
      line-height: 1.15;
      color: var(--text-primary);
      margin-bottom: 16px;
    }
    .hero-subtitle {
      font-size: 18px;
      color: var(--text-secondary);
      margin-bottom: 32px;
      max-width: 560px;
      line-height: 1.7;
    }

    .hero-search-wrapper {
      position: relative;
      max-width: 640px;
      margin-bottom: 24px;
    }
    .hero-search-bar-new {
      display: flex;
      align-items: center;
      background: #fff;
      border: 1px solid var(--primary);
      border-radius: 40px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
      overflow: hidden;
      height: 60px;
    }
    .search-input-new {
      flex: 1;
      padding: 0 24px;
      border: none;
      font-size: 16px;
      font-family: var(--font-body);
      outline: none;
      color: var(--text-primary);
      background: transparent;
    }
    .search-input-new::placeholder { color: var(--text-muted); }
    .search-btn-new {
      width: 80px;
      height: 100%;
      background: var(--primary);
      color: #fff;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border-radius: 0 40px 40px 0;
      transition: background 0.2s;
    }
    .search-btn-new:hover {
      background: var(--primary-dark);
    }

    /* Home Filter Pills */
    .home-filter-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 28px;
    }
    .filter-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      border: 1.5px solid var(--border);
      border-radius: var(--radius-full);
      background: #fff;
      font-size: 13px;
      font-weight: 600;
      font-family: var(--font-body);
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.2s;
    }
    .filter-pill:hover {
      border-color: var(--primary);
      color: var(--primary-dark);
    }
    .filter-pill.active {
      background: var(--primary);
      border-color: var(--primary);
      color: #fff;
    }
    .pill-icon { font-size: 15px; }

    .hero-trust-badges { display: flex; flex-wrap: wrap; gap: 12px; }
    .trust-badge {
      font-size: 13px; font-weight: 500; color: var(--text-secondary);
      background: var(--bg-secondary);
      padding: 6px 12px; border-radius: 20px; border: 1px solid var(--border);
    }

    /* ======= CATEGORIES ======= */
    .categories-section {
      background: transparent;
      position: relative;
      z-index: 10;
      margin-top: -64px;
      padding-top: 0;
    }
    .category-row {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      gap: 16px;
      padding-bottom: 16px;
      position: relative;
      z-index: 5;
      width: 100%;
    }
    .category-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 24px 16px;
      background: #fff;
      border: none;
      box-shadow: 0 4px 12px rgba(0,0,0,0.06);
      border-radius: var(--radius-lg);
      text-decoration: none;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      width: 100%;
    }
    .category-card:hover {
      box-shadow: 0 16px 32px rgba(245,158,11,0.18);
      transform: translateY(-6px);
    }
    .cat-icon { font-size: 44px; }
    .cat-label { font-size: 17px; font-weight: 700; color: var(--text-primary); white-space: nowrap; }
    .cat-count { font-size: 14px; color: var(--text-muted); }

    /* ======= SECTION HEADER ROW ======= */
    .section-header-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 32px;
      flex-wrap: wrap;
      gap: 16px;
    }

    /* ======= EQUIPMENT GRID ======= */
    .eq-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }
    .eq-card-img-placeholder {
      width: 100%;
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 72px;
    }
    .eq-card-sep { color: var(--border-strong); font-size: 12px; }
    .eq-card-rate-unit { font-size: 14px; font-weight: 400; color: var(--text-muted); }
    .book-btn { margin-top: 16px; font-weight: 700; }
    .verified-badge {
      background: #d1fae5; color: #065f46; font-size: 10px;
      padding: 3px 8px; border-radius: 20px; font-weight: 700;
      display: inline-block; margin-left: 6px;
    }

    /* ======= EMPTY STATE ======= */
    .empty-state {
      text-align: center;
      padding: 80px 24px;
      color: var(--text-muted);
    }
    .empty-icon { font-size: 64px; margin-bottom: 16px; }
    .empty-state h3 { font-size: 20px; color: var(--text-primary); margin-bottom: 8px; }

    /* ======= SUPPLIER CTA ======= */
    .supplier-cta-section {
      padding: 64px 0;
      background: var(--bg-tertiary);
    }
    .supplier-cta-card {
      background: var(--secondary);
      border-radius: var(--radius-xl);
      padding: 56px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 40px;
    }
    .supplier-cta-text h2 {
      font-size: 28px; font-weight: 700; color: #fff; margin-bottom: 12px;
    }
    .supplier-cta-text p {
      font-size: 16px; color: rgba(255,255,255,0.7); margin-bottom: 28px; max-width: 480px; line-height: 1.7;
    }
    .supplier-cta-actions { display: flex; gap: 16px; flex-wrap: wrap; }
    .btn-outline-supplier {
      background: transparent; color: #fff; border: 2px solid rgba(255,255,255,0.3);
      padding: 14px 28px; border-radius: var(--radius-md); font-weight: 600; text-decoration: none;
      transition: all 0.2s; display: inline-flex; align-items: center;
    }
    .btn-outline-supplier:hover { border-color: #fff; background: rgba(255,255,255,0.05); color: #fff; }
    .supplier-cta-image { font-size: 80px; flex-shrink: 0; }

    /* ======= STATS ======= */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
    }
    .stat-emoji { font-size: 36px; margin-bottom: 12px; }
    .stat-value {
      font-family: var(--font-heading);
      font-size: 40px; font-weight: 800; color: var(--primary-dark);
      line-height: 1;
    }
    .stat-label { font-size: 16px; font-weight: 600; color: var(--text-primary); margin-top: 4px; }
    .stat-desc { font-size: 14px; color: var(--text-muted); margin-top: 4px; }

    /* ======= FEATURES ======= */
    .features-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }
    .feature-card {
      padding: 32px 28px;
      border: 1.5px solid var(--border);
      border-radius: var(--radius-xl);
      background: var(--bg-primary);
      transition: all 0.2s;
    }
    .feature-card:hover {
      border-color: var(--primary);
      box-shadow: 0 8px 24px rgba(245,158,11,0.12);
      transform: translateY(-4px);
    }
    .feature-icon { font-size: 40px; margin-bottom: 20px; }
    .feature-title { font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 10px; }
    .feature-desc { font-size: 14px; color: var(--text-secondary); line-height: 1.7; }

    /* ======= TESTIMONIALS ======= */
    .testimonials-section {
      background: var(--secondary);
      padding: 80px 0;
    }
    .testimonials-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 24px;
    }
    .testimonial-card {
      background: rgba(255,255,255,0.07);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: var(--radius-xl);
      padding: 28px;
      transition: all 0.2s;
    }
    .testimonial-card:hover { background: rgba(255,255,255,0.1); transform: translateY(-3px); }
    .testimonial-stars { font-size: 18px; margin-bottom: 12px; }
    .testimonial-title { font-size: 16px; font-weight: 700; color: #fff; margin-bottom: 10px; }
    .testimonial-text { font-size: 14px; color: rgba(255,255,255,0.65); line-height: 1.7; margin-bottom: 20px; }
    .testimonial-author { display: flex; align-items: center; gap: 12px; }
    .author-avatar {
      width: 40px; height: 40px; border-radius: 50%;
      background: var(--primary); color: var(--text-primary);
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 15px; flex-shrink: 0;
    }
    .author-name { font-size: 14px; font-weight: 600; color: #fff; }
    .author-location { font-size: 12px; color: rgba(255,255,255,0.5); margin-top: 2px; }

    /* ======= FAQ ======= */
    .faq-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-width: 780px;
      margin: 0 auto;
    }
    .faq-item {
      background: var(--bg-primary);
      border: 1.5px solid var(--border);
      border-radius: var(--radius-md);
      overflow: hidden;
      cursor: pointer;
      transition: border-color 0.2s;
    }
    .faq-item.open { border-color: var(--primary); }
    .faq-q {
      padding: 18px 20px;
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      font-weight: 600; font-size: 14px; color: var(--text-primary);
    }
    .faq-arrow { color: var(--primary); flex-shrink: 0; font-size: 12px; }
    .faq-a {
      padding: 0 20px 18px;
      font-size: 14px; color: var(--text-secondary); line-height: 1.7;
    }
    .text-amber { color: var(--primary); }
    .text-sm { font-size: 14px; }
    .text-center { text-align: center; }

    /* ======= OWNER COMMUNITY SECTION ======= */
    .owner-community-section {
      padding: 64px 0;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    }
    .community-card {
      background: linear-gradient(135deg, #1e293b, #334155);
      border-radius: var(--radius-xl);
      padding: 56px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 48px;
      border: 1px solid rgba(255,255,255,0.08);
      position: relative;
      overflow: hidden;
    }
    .community-card::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -20%;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(245,158,11,0.12) 0%, transparent 70%);
      border-radius: 50%;
    }
    .community-content { flex: 1; position: relative; z-index: 1; }
    .community-badge {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(245,158,11,0.15); color: var(--primary);
      padding: 6px 16px; border-radius: 20px; font-size: 13px; font-weight: 700;
      margin-bottom: 20px;
    }
    .community-content h2 {
      font-size: 28px; font-weight: 800; color: #fff;
      margin-bottom: 14px; line-height: 1.3;
    }
    .community-content > p {
      font-size: 15px; color: rgba(255,255,255,0.6);
      line-height: 1.7; margin-bottom: 28px; max-width: 560px;
    }
    .community-features { display: flex; flex-direction: column; gap: 16px; }
    .cf-item {
      display: flex; align-items: flex-start; gap: 14px;
      padding: 14px 18px;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: var(--radius-md);
      transition: background 0.2s;
    }
    .cf-item:hover { background: rgba(255,255,255,0.08); }
    .cf-icon { font-size: 24px; flex-shrink: 0; margin-top: 2px; }
    .cf-item strong { display: block; font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 4px; }
    .cf-item span { font-size: 13px; color: rgba(255,255,255,0.5); line-height: 1.4; }
    .community-visual {
      text-align: center; flex-shrink: 0;
      position: relative; z-index: 1;
    }
    .cv-emoji { font-size: 100px; margin-bottom: 12px; }
    .cv-text {
      font-size: 18px; font-weight: 800; color: var(--primary);
      text-transform: uppercase; letter-spacing: 1px;
    }

    /* ======= RESPONSIVE ======= */
    @media (max-width: 1200px) {
      .category-row { grid-template-columns: repeat(4, 1fr); }
    }
    @media (max-width: 1024px) {
      .eq-grid { grid-template-columns: repeat(2, 1fr); }
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .features-grid { grid-template-columns: repeat(2, 1fr); }
      .testimonials-grid { grid-template-columns: 1fr; }
    }

    @media (max-width: 768px) {
      .hero-section { padding: 48px 0 40px; }
      .hero-search-bar { flex-direction: column; border-radius: var(--radius-md); }
      .search-select { width: 100%; background: var(--bg-secondary); border-bottom: 1px solid var(--border); }
      .search-divider { display: none; }
      .search-input { width: 100%; padding: 12px 16px; }
      .search-btn { width: 100%; border-left: none; border-top: 1px solid var(--border); border-radius: 0; }
      .category-row { grid-template-columns: repeat(2, 1fr); }
      .eq-grid { grid-template-columns: 1fr; }
      .stats-grid { grid-template-columns: 1fr; }
      .features-grid { grid-template-columns: 1fr; }
      .supplier-cta-card { flex-direction: column; padding: 32px 24px; text-align: center; }
      .supplier-cta-image { display: none; }
      .supplier-cta-actions { justify-content: center; }
      .section-title { font-size: 24px; }
    }
  `]
})
export class HomeComponent implements OnInit, OnDestroy, AfterViewInit {
  private api = inject(ApiService);
  private mockData = inject(MockDataService);
  private router = inject(Router);
  auth = inject(AuthService);
  public stats = inject(PlatformStatsService);
  private toast = inject(ToastService);
  subscription = inject(SubscriptionService);

  allEquipment = signal<Equipment[]>([]);
  loadingEquipment = signal(true);
  currentPage = signal(1);
  homeFilter = signal('');
  pageSize = 12;
  searchQuery = '';
  searchType = '';

  // Dynamic stats from DB
  equipmentCount = signal(0);
  districtCount = computed(() => {
    const equipment = this.allEquipment();
    const uniqueDistricts = new Set(equipment.map(e => e.district));
    return Math.max(14, uniqueDistricts.size);
  });

  openFaq = signal<number | null>(null);

  private sub = new Subscription();

  equipmentTypes = EQUIPMENT_TYPES;

  categories = signal<{ value: string, label: string, icon: string, count: number }[]>([
    { value: 'TRACTOR', label: 'Tractors', icon: '🚜', count: 0 },
    { value: 'HARVESTER', label: 'Harvesters', icon: '🌾', count: 0 },
    { value: 'PUMP', label: 'Pumps', icon: '⛽', count: 0 },
    { value: 'PLOUGH', label: 'Ploughs', icon: '⚙️', count: 0 },
    { value: 'SEEDER', label: 'Seeders', icon: '🌱', count: 0 },
    { value: 'SPRAYER', label: 'Sprayers', icon: '💦', count: 0 },
    { value: 'THRESHER', label: 'Threshers', icon: '🏭', count: 0 },
    { value: 'IRRIGATION', label: 'Irrigation', icon: '💧', count: 0 },
  ]);


  features = [
    { icon: '✅', title: 'Easy Online Rental', desc: 'Browse, select, and book farm equipment in minutes. No paperwork, no hassle — just pick your dates and confirm.' },
    { icon: '📍', title: 'Statewide Coverage', desc: 'Equipment available across 20+ districts of Maharashtra. Find machinery near your farm, reduce transport costs.' },
    { icon: '🎧', title: 'We Handle Everything', desc: 'Transparent pricing, secure payments, and reliable customer support. Focus on farming, we handle the logistics.' },
  ];

  testimonials = [
    { title: 'Saved my harvest season!', text: 'Found a John Deere tractor in Nashik within 10 minutes. The booking process was incredibly smooth and the equipment was in perfect condition.', name: 'Rajesh Patil', location: 'Nashik, Maharashtra' },
    { title: 'Best platform for farmers', text: 'As a small farmer, I cannot afford to buy machinery. KrishiRent lets me rent exactly when I need it. Saved ₹4 lakhs in purchase costs this year.', name: 'Suresh Jadhav', location: 'Ahmednagar, Maharashtra' },
    { title: 'Excellent irrigation equipment', text: 'Rented a drip irrigation kit for my 5-acre tomato field. The pricing was transparent with no hidden charges. Will definitely use again next season.', name: 'Priya Deshmukh', location: 'Pune, Maharashtra' },
    { title: 'Great harvester, on time!', text: 'Booked a harvester during peak season when everyone needed one. KrishiRent found me an available unit, confirmed within minutes. Very reliable!', name: 'Mohan Kulkarni', location: 'Kolhapur, Maharashtra' },
  ];

  faqs = [
    { q: 'How do I rent equipment?', a: 'Browse available equipment, select your preferred machinery, pick a start and end time, and click "Book Now". The system will verify availability and confirm your booking instantly.' },
    { q: 'What is the minimum booking duration?', a: 'The minimum booking is 2 hours. Maximum is 72 hours (3 days). You will be charged per hour based on the equipment\'s hourly rate.' },
    { q: 'What are the operating hours for heavy machinery?', a: 'Tractors and Harvesters can only be booked between 6:00 AM and 8:00 PM. Stationary equipment like Pumps and Irrigation systems are available 24/7.' },
    { q: 'Is fuel included in the rental?', a: 'No, fuel is not included. KrishiRent operates on a dry rental basis — farmers are responsible for providing diesel or petrol on-site.' },
    { q: 'What is the cancellation policy?', a: 'Cancel more than 24 hours before start: 100% refund. 12–24 hours: 80% refund. Less than 12 hours: 50% refund. After booking start: No refund. Platform fee (5%) is non-refundable.' },
    { q: 'How is pricing calculated?', a: 'All prices are calculated server-side. Hourly rates apply with a daily cap at 8 hours (so a 10-hour booking costs the same as 8 hours). A 5% platform fee is added on top of the base cost.' },
    { q: 'What is a transit buffer?', a: 'Each booking automatically blocks 1 hour before and after to allow for equipment transport. This prevents scheduling conflicts between consecutive bookings.' },
    { q: 'Can I book as an owner?', a: 'No. Equipment owners cannot book equipment — only farmers (renters) can create bookings. Owners list their machinery for farmers to rent.' },
  ];

  filteredHomeEquipment = computed(() => {
    const filter = this.homeFilter();
    let all = this.allEquipment();
    // For owners, exclude their own equipment
    if (this.auth.hasRole('OWNER') && this.auth.user()?.id) {
      all = all.filter(e => e.ownerId !== this.auth.user()!.id);
    }
    let result = filter ? all.filter(e => e.type === filter) : all;
    // Priority listing: Standard & Pro plan owners appear first
    result = [...result].sort((a, b) => {
      const planA = this.subscription.getPlan(a.ownerId);
      const planB = this.subscription.getPlan(b.ownerId);
      const prioA = planA.priorityListing ? 1 : 0;
      const prioB = planB.priorityListing ? 1 : 0;
      return prioB - prioA;
    });
    return result;
  });

  pagedEquipment = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredHomeEquipment().slice(start, start + this.pageSize);
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filteredHomeEquipment().length / this.pageSize)));

  pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
      return pages;
    }
    if (current <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i);
      pages.push(-1); pages.push(total);
    } else if (current >= total - 3) {
      pages.push(1); pages.push(-1);
      for (let i = total - 4; i <= total; i++) pages.push(i);
    } else {
      pages.push(1); pages.push(-1);
      for (let i = current - 1; i <= current + 1; i++) pages.push(i);
      pages.push(-1); pages.push(total);
    }
    return pages;
  });

  ngOnInit() {
    if (this.auth.hasRole('ADMIN')) {
      this.router.navigate(['/admin'], { queryParams: { tab: 'overview' } });
      return;
    }

    this.loadEquipment();

    this.sub.add(
      this.api.getEquipmentCountByCategory().subscribe(counts => {
        const updated = this.categories().map(c => ({
          ...c,
          count: counts && typeof counts[c.value] === 'number' ? counts[c.value] : 0
        }));
        this.categories.set(updated);
      })
    );

    // Fetch dynamic platform stats
    this.stats.refresh();

    this.sub.add(
      this.api.getEquipmentCount().subscribe(count => {
        this.equipmentCount.set(typeof count === 'number' ? count : 0);
      })
    );
  }

  ngAfterViewInit() { }
  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  logoutAndRegisterOwner() {
    this.auth.logout();
    this.router.navigate(['/auth'], { queryParams: { mode: 'register', role: 'owner' } });
  }

  private loadEquipment() {
    this.loadingEquipment.set(true);
    this.api.getEquipment().subscribe(data => {
      this.allEquipment.set(data?.length ? data : this.mockData.getEquipment());
      this.loadingEquipment.set(false);
    });
  }

  onSearch() {
    this.router.navigate(['/equipment'], {
      queryParams: {
        type: this.searchType || null,
        q: this.searchQuery || null
      }
    });
  }

  setHomeFilter(type: string) {
    this.homeFilter.set(type);
    this.currentPage.set(1);
  }

  goToDetail(id: number) {
    this.router.navigate(['/equipment', id]);
  }

  setPage(p: number) { this.currentPage.set(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  nextPage() { if (this.currentPage() < this.totalPages()) this.currentPage.update(p => p + 1); }
  prevPage() { if (this.currentPage() > 1) this.currentPage.update(p => p - 1); }

  minOf(a: number, b: number) { return Math.min(a, b); }

  getTypeIcon(type: string): string { return TYPE_ICONS[type] || '🔧'; }
  getImage(eq: Equipment): string { return eq.imageUrl || CATEGORY_IMAGES[eq.type] || CATEGORY_IMAGES['DEFAULT']; }
  getTypeBg(type: string): string { return TYPE_COLORS[type]?.bg || '#F3F4F6'; }
  getTypeColor(type: string): string { return TYPE_COLORS[type]?.text || '#374151'; }
  getCardGradient(type: string): string {
    const gradients: Record<string, string> = {
      TRACTOR: 'linear-gradient(135deg,#FEF3C7,#FDE68A)',
      HARVESTER: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
      PUMP: 'linear-gradient(135deg,#DBEAFE,#BFDBFE)',
      PLOUGH: 'linear-gradient(135deg,#E7E5E4,#D6D3D1)',
      SEEDER: 'linear-gradient(135deg,#D1FAE5,#A7F3D0)',
      SPRAYER: 'linear-gradient(135deg,#EDE9FE,#DDD6FE)',
      THRESHER: 'linear-gradient(135deg,#FCE7F3,#FBCFE8)',
      IRRIGATION: 'linear-gradient(135deg,#CFFAFE,#A5F3FC)',
    };
    return gradients[type] || 'linear-gradient(135deg,#F1F5F9,#E2E8F0)';
  }

  toggleFaq(i: number) {
    this.openFaq.set(this.openFaq() === i ? null : i);
  }
}
