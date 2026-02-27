import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { CartService } from '../../services/cart.service';
import { MockDataService } from '../../services/mock-data.service';
import { SubscriptionService } from '../../services/subscription.service';
import { Equipment, EQUIPMENT_TYPES, DISTRICTS, SUB_CATEGORIES, DISTRICT_CITIES, CATEGORY_IMAGES } from '../../models/equipment.model';

const TYPE_ICONS: Record<string, string> = {
  TRACTOR: '🚜', HARVESTER: '🌾', PUMP: '⛽',
  PLOUGH: '⚙️', SEEDER: '🌱', SPRAYER: '💦',
  THRESHER: '🏭', IRRIGATION: '💧'
};
const TYPE_BG: Record<string, string> = {
  TRACTOR: '#FEF3C7', HARVESTER: '#FEE2E2', PUMP: '#DBEAFE', PLOUGH: '#E7E5E4',
  SEEDER: '#D1FAE5', SPRAYER: '#EDE9FE', THRESHER: '#FCE7F3', IRRIGATION: '#CFFAFE'
};
const TYPE_TEXT: Record<string, string> = {
  TRACTOR: '#B45309', HARVESTER: '#B91C1C', PUMP: '#1D4ED8', PLOUGH: '#57534E',
  SEEDER: '#065F46', SPRAYER: '#6D28D9', THRESHER: '#9D174D', IRRIGATION: '#0E7490'
};
const TYPE_GRADIENT: Record<string, string> = {
  TRACTOR: 'linear-gradient(135deg,#FEF3C7,#FDE68A)',
  HARVESTER: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
  PUMP: 'linear-gradient(135deg,#DBEAFE,#BFDBFE)',
  PLOUGH: 'linear-gradient(135deg,#E7E5E4,#D6D3D1)',
  SEEDER: 'linear-gradient(135deg,#D1FAE5,#A7F3D0)',
  SPRAYER: 'linear-gradient(135deg,#EDE9FE,#DDD6FE)',
  THRESHER: 'linear-gradient(135deg,#FCE7F3,#FBCFE8)',
  IRRIGATION: 'linear-gradient(135deg,#CFFAFE,#A5F3FC)',
};

@Component({
  selector: 'app-equipment-browse',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="browse-page">
      <!-- Header -->
      <div class="browse-header">
        <div class="container-app">
          <div class="breadcrumb">
            <a routerLink="/">Home</a>
            <span>›</span>
            <span>Equipment</span>
          </div>
          <h1 class="browse-title">Browse Agricultural Equipment</h1>

          <!-- Search bar -->
          <div class="browse-search-bar">
            <input type="text" [(ngModel)]="searchQuery" (ngModelChange)="onFilterChange()"
                   placeholder="Search by name or location..." class="search-input" />
            <select [(ngModel)]="selectedSort" (ngModelChange)="onFilterChange()" class="sort-select">
              <option value="default">Sort: Default</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-az">Name: A–Z</option>
            </select>
          </div>
        </div>
      </div>

      <div class="browse-body container-app">
        <!-- Sidebar Filters -->
        <aside class="filter-sidebar">
          <div class="filter-header">
            <h3>Filters</h3>
            @if (hasActiveFilters()) {
              <button class="clear-filters" (click)="clearFilters()">Clear All</button>
            }
          </div>

          <!-- Equipment Type (Category) -->
          <div class="filter-section">
            <h4 class="filter-section-title">Category</h4>
            @for (t of equipmentTypes; track t.value) {
              <label class="filter-checkbox">
                <input type="checkbox" [checked]="selectedTypes.includes(t.value)"
                       (change)="toggleType(t.value)" />
                <span class="checkbox-icon">{{ t.icon }}</span>
                <span>{{ t.label }}</span>
              </label>
            }
          </div>

          <!-- Sub Category -->
          <div class="filter-section">
            <h4 class="filter-section-title">Sub Category</h4>
            <select [(ngModel)]="selectedSubCategory" (ngModelChange)="onFilterChange()" class="filter-select">
              <option value="">All Sub Categories</option>
              @for (sc of filteredSubCategories(); track sc) {
                <option [value]="sc">{{ sc }}</option>
              }
            </select>
          </div>

          <!-- Price Range -->
          <div class="filter-section">
            <h4 class="filter-section-title">Hourly Rate (₹)</h4>
            <div class="price-range">
              <input type="number" [(ngModel)]="minRate" (ngModelChange)="onFilterChange()"
                     placeholder="100" class="price-input" min="100" />
              <span>—</span>
              <input type="number" [(ngModel)]="maxRate" (ngModelChange)="onFilterChange()"
                     placeholder="Max" class="price-input" min="100" />
            </div>
          </div>

          <!-- District -->
          <div class="filter-section">
            <h4 class="filter-section-title">District</h4>
            <select [(ngModel)]="selectedDistrict" (ngModelChange)="onFilterChange()" class="filter-select">
              <option value="">All Districts</option>
              @for (d of districts; track d) {
                <option [value]="d">{{ d }}</option>
              }
            </select>
          </div>
        </aside>

        <!-- Main content -->
        <main class="browse-main">
          <div class="browse-result-info">
            <span>Showing <strong>{{ filteredEquipment().length }}</strong> equipment</span>
            @if (hasActiveFilters()) {
              <span class="filter-active-tag">Filters Active</span>
            }
          </div>

          @if (loading()) {
            <div class="eq-grid">
              @for (s of [1,2,3,4,5,6]; track s) {
                <div class="card" style="overflow:hidden;">
                  <div class="skeleton" style="height:200px;border-radius:0;"></div>
                  <div class="card-body" style="display:flex;flex-direction:column;gap:8px;">
                    <div class="skeleton" style="height:12px;width:60%;"></div>
                    <div class="skeleton" style="height:18px;width:80%;"></div>
                    <div class="skeleton" style="height:12px;width:50%;"></div>
                    <div class="skeleton" style="height:36px;border-radius:8px;margin-top:8px;"></div>
                  </div>
                </div>
              }
            </div>
          } @else if (pagedEquipment().length === 0) {
            <div class="empty-state">
              <div class="empty-icon">🔍</div>
              <h3>No equipment found</h3>
              <p>Try adjusting filters or <button class="link-btn" (click)="clearFilters()">clear all filters</button></p>
            </div>
          } @else {
            <div class="eq-grid">
              @for (eq of pagedEquipment(); track eq.id) {
                <div class="eq-card" (click)="goToDetail(eq.id)">
                  <div class="eq-card-img-placeholder" [style.background]="getGradient(eq.type)">
                    <img [src]="getImage(eq)" alt="Preview" style="width: 100%; height: 100%; object-fit: cover;" />
                  </div>
                  <div class="eq-card-body">
                    <span class="eq-card-type-badge"
                          [style.background]="getTypeBg(eq.type)"
                          [style.color]="getTypeText(eq.type)">
                      {{ eq.type }}
                    </span>
                    @if (subscription.getPlan(eq.ownerId).verifiedBadge) {
                      <span class="verified-badge">✓ Verified</span>
                    }
                    <h3 class="eq-card-name">{{ eq.name }}</h3>
                    <div class="eq-card-location">
                      <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                      {{ formatLocation(eq) }}
                    </div>
                    @if (eq.status !== 'AVAILABLE') {
                      <div class="status-unavailable">⚠️ {{ eq.status }}</div>
                    }
                    <div class="eq-card-pricing">
                      <span class="eq-card-rate-main">₹{{ eq.hourlyRate | number }}<span style="font-size:14px;font-weight:400;color:var(--text-muted);">/hr</span></span>
                      <span style="color:var(--border-strong);font-size:12px;">•</span>
                      <span class="eq-card-rate-secondary">₹{{ (eq.hourlyRate * 8) | number }}/day</span>
                    </div>
                    @if (auth.hasRole('OWNER') || auth.hasRole('ADMIN')) {
                      <div style="margin-top: 16px;">
                        <button class="btn btn-outline btn-block" style="font-weight: 700;"
                                (click)="$event.stopPropagation(); goToDetail(eq.id)">
                          🔍 View Details
                        </button>
                      </div>
                    } @else {
                    <div style="display: flex; gap: 8px; margin-top: 16px;">
                      <button class="btn btn-outline" style="flex: 1; font-weight: 700;"
                              (click)="$event.stopPropagation(); goToDetail(eq.id)">
                        View Details
                      </button>
                      <button class="btn" style="flex: 1; font-weight: 700;"
                              [class.btn-outline]="!cart.isSaved(eq.id)" [class.btn-saved]="cart.isSaved(eq.id)"
                              (click)="$event.stopPropagation(); toggleSave(eq)">
                        {{ cart.isSaved(eq.id) ? '❤️ Saved' : '🤍 Save' }}
                      </button>
                    </div>
                    }
                  </div>
                </div>
              }
            </div>

            <!-- Pagination -->
            <div class="pagination-wrap">
              <div class="pagination-info">
                Showing {{ (currentPage()-1)*pageSize+1 }}–{{ minOf(currentPage()*pageSize, filteredEquipment().length) }} of {{ filteredEquipment().length }}
              </div>
              <div class="pagination-controls">
                <button class="pagination-btn" (click)="prevPage()" [disabled]="currentPage()===1">← Prev</button>
                @for (p of pageNumbers(); track p) {
                  @if (p === -1) {
                    <span class="pagination-btn" style="border:none;cursor:default;">...</span>
                  } @else {
                    <button class="pagination-btn" [class.active]="currentPage()===p" (click)="setPage(p)">{{p}}</button>
                  }
                }
                <button class="pagination-btn" (click)="nextPage()" [disabled]="currentPage()===totalPages()">Next →</button>
              </div>
            </div>
          }
        </main>
      </div>
    </div>
  `,
  styles: [`
    .browse-page { background: var(--bg-secondary); min-height: 100vh; }
    .browse-header {
      background: var(--secondary);
      padding: 32px 0 28px;
      color: #fff;
    }
    .breadcrumb {
      display: flex; align-items: center; gap: 8px;
      font-size: 13px; color: rgba(255,255,255,0.6); margin-bottom: 12px;
    }
    .breadcrumb a { color: var(--primary); text-decoration: none; }
    .browse-title { font-size: 28px; font-weight: 700; color: #fff; margin-bottom: 20px; }
    .browse-search-bar {
      display: flex; gap: 12px; flex-wrap: wrap;
    }
    .search-input {
      flex: 1; min-width: 240px;
      padding: 12px 16px; border: none; border-radius: var(--radius-sm);
      font-size: 14px; font-family: var(--font-body); outline: none;
      background: rgba(255,255,255,0.1); color: #fff; border: 1px solid rgba(255,255,255,0.2);
    }
    .search-input::placeholder { color: rgba(255,255,255,0.5); }
    .search-input:focus { background: rgba(255,255,255,0.15); border-color: var(--primary); }
    .sort-select {
      padding: 12px 16px; border: 1px solid rgba(255,255,255,0.2);
      border-radius: var(--radius-sm); background: rgba(255,255,255,0.1);
      color: #fff; font-size: 14px; font-family: var(--font-body); outline: none; cursor: pointer;
    }
    .sort-select option { background: var(--secondary); color: #fff; }

    .browse-body {
      display: grid;
      grid-template-columns: 260px 1fr;
      gap: 24px;
      padding-top: 28px;
      padding-bottom: 48px;
      align-items: start;
    }

    /* Sidebar */
    .filter-sidebar {
      background: var(--bg-primary);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 20px;
      position: sticky;
      top: calc(var(--navbar-height) + 16px);
    }
    .filter-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .filter-header h3 { font-size: 16px; font-weight: 700; color: var(--text-primary); }
    .clear-filters { font-size: 13px; color: var(--error); background: none; border: none; cursor: pointer; font-weight: 500; }
    .filter-section { margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid var(--border); }
    .filter-section:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
    .filter-section-title { font-size: 13px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px; }
    .filter-checkbox {
      display: flex; align-items: center; gap: 8px; padding: 6px 0;
      font-size: 14px; color: var(--text-primary); cursor: pointer;
    }
    .filter-checkbox input[type="checkbox"] { accent-color: var(--primary); cursor: pointer; }
    .checkbox-icon { font-size: 16px; }
    .price-range { display: flex; align-items: center; gap: 8px; }
    .price-input {
      flex: 1; padding: 8px 10px; border: 1.5px solid var(--border);
      border-radius: var(--radius-xs); font-size: 13px; font-family: var(--font-body);
      outline: none; color: var(--text-primary); width: 0;
    }
    .price-input:focus { border-color: var(--primary); }
    .filter-select {
      width: 100%; padding: 10px 12px; border: 1.5px solid var(--border);
      border-radius: var(--radius-sm); font-size: 14px; font-family: var(--font-body);
      outline: none; color: var(--text-primary); background: var(--bg-primary); cursor: pointer;
    }
    .filter-select:focus { border-color: var(--primary); }

    /* Main */
    .browse-main { }
    .browse-result-info {
      display: flex; align-items: center; gap: 12px;
      font-size: 14px; color: var(--text-secondary); margin-bottom: 20px;
    }
    .filter-active-tag {
      background: var(--primary-light); color: var(--primary-dark);
      padding: 3px 8px; border-radius: 12px; font-size: 12px; font-weight: 600;
    }

    /* Equipment grid */
    .eq-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .eq-card-img-placeholder {
      width: 100%; height: 180px;
      display: flex; align-items: center; justify-content: center;
    }
    .status-unavailable {
      font-size: 12px; color: var(--warning); font-weight: 500; margin-top: 4px;
    }
    .empty-state { text-align: center; padding: 80px 24px; color: var(--text-muted); }
    .empty-icon { font-size: 56px; margin-bottom: 16px; }
    .empty-state h3 { font-size: 18px; color: var(--text-primary); margin-bottom: 8px; }
    .link-btn { background: none; border: none; color: var(--primary); cursor: pointer; font-weight: 600; font-size: 14px; }
    .btn-saved {
      background: #fef2f2 !important;
      border: 1.5px solid #fca5a5 !important;
      color: #dc2626 !important;
    }
    .btn-saved:hover { background: #fee2e2 !important; }
    .verified-badge {
      background: #d1fae5; color: #065f46; font-size: 10px;
      padding: 3px 8px; border-radius: 20px; font-weight: 700;
      display: inline-block; margin-left: 6px;
    }

    @media (max-width: 1024px) {
      .browse-body { grid-template-columns: 1fr; }
      .filter-sidebar { position: static; }
      .eq-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .eq-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class EquipmentBrowseComponent implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);
  private mockData = inject(MockDataService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  cart = inject(CartService);
  private toast = inject(ToastService);
  subscription = inject(SubscriptionService);

  allEquipment = signal<Equipment[]>([]);
  loading = signal(true);
  currentPage = signal(1);
  filterVersion = signal(0);
  pageSize = 9;

  searchQuery = '';
  selectedTypes: string[] = [];
  selectedDistrict = '';
  selectedSort = 'default';
  selectedSubCategory = '';
  minRate: number | null = null;
  maxRate: number | null = null;

  equipmentTypes = EQUIPMENT_TYPES;
  districts = DISTRICTS;

  filteredSubCategories = computed(() => {
    this.filterVersion();
    let subCats: string[] = [];

    // Determine mapping basis: if category checked, show only those subs, else show all
    const keysToMap = this.selectedTypes.length > 0 ? this.selectedTypes : Object.keys(SUB_CATEGORIES);

    keysToMap.forEach(t => {
      if (SUB_CATEGORIES[t]) {
        subCats = [...subCats, ...SUB_CATEGORIES[t]];
      }
    });

    return Array.from(new Set(subCats)).sort();
  });

  filteredEquipment = computed(() => {
    this.filterVersion(); // track filter changes
    let eq = this.allEquipment();
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      eq = eq.filter(e => e.name.toLowerCase().includes(q) || e.location.toLowerCase().includes(q) || e.district.toLowerCase().includes(q));
    }
    if (this.selectedTypes.length > 0) {
      eq = eq.filter(e => this.selectedTypes.includes(e.type));
    }
    if (this.selectedDistrict) {
      eq = eq.filter(e => e.district === this.selectedDistrict);
    }
    if (this.selectedSubCategory) {
      eq = eq.filter(e => e.subCategory === this.selectedSubCategory);
    }
    if (this.minRate !== null) eq = eq.filter(e => e.hourlyRate >= this.minRate!);
    else eq = eq.filter(e => e.hourlyRate >= 100);

    if (this.maxRate !== null) eq = eq.filter(e => e.hourlyRate <= this.maxRate!);

    switch (this.selectedSort) {
      case 'price-asc': eq = [...eq].sort((a, b) => a.hourlyRate - b.hourlyRate); break;
      case 'price-desc': eq = [...eq].sort((a, b) => b.hourlyRate - a.hourlyRate); break;
      case 'name-az': eq = [...eq].sort((a, b) => a.name.localeCompare(b.name)); break;
      default:
        // Priority listing: Standard & Pro plan owners appear first
        eq = [...eq].sort((a, b) => {
          const planA = this.subscription.getPlan(a.ownerId);
          const planB = this.subscription.getPlan(b.ownerId);
          const prioA = planA.priorityListing ? 1 : 0;
          const prioB = planB.priorityListing ? 1 : 0;
          return prioB - prioA;
        });
        break;
    }
    return eq;
  });

  pagedEquipment = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredEquipment().slice(start, start + this.pageSize);
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filteredEquipment().length / this.pageSize)));

  pageNumbers = computed(() => {
    const total = this.totalPages();
    const cur = this.currentPage();
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages: number[] = [1];
    if (cur > 3) pages.push(-1);
    for (let i = Math.max(2, cur - 1); i <= Math.min(total - 1, cur + 1); i++) pages.push(i);
    if (cur < total - 2) pages.push(-1);
    pages.push(total);
    return pages;
  });

  hasActiveFilters = computed(() => {
    this.filterVersion(); // track filter changes
    return this.selectedTypes.length > 0 || !!this.selectedDistrict || !!this.searchQuery ||
      !!this.selectedSubCategory || this.minRate !== null || this.maxRate !== null;
  });

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['type']) {
        this.selectedTypes = [params['type']];
      }
      if (params['q']) {
        this.searchQuery = params['q'];
      }
    });
    this.loadEquipment();
  }

  private loadEquipment() {
    this.loading.set(true);
    this.api.getEquipment().subscribe(data => {
      // Seamlessly merge real backend data with simulated session mock data
      const realEq = (data && data.length > 0) ? data : [];
      const mockEq = this.mockData.getEquipment();

      // Combine both streams
      const combined = [...realEq, ...mockEq];

      // Deduplicate by name+createdAt to prevent default mock items from doubling up with seeded DB items
      const uniqueEq = Array.from(new Map(combined.map(item => [item.name + item.createdAt, item])).values());

      this.allEquipment.set(uniqueEq);
      this.loading.set(false);
    });
  }

  onFilterChange() {
    this.currentPage.set(1);
    this.filterVersion.update(v => v + 1);
  }

  toggleType(type: string) {
    if (this.selectedTypes.includes(type)) {
      this.selectedTypes = this.selectedTypes.filter(t => t !== type);
    } else {
      this.selectedTypes = [...this.selectedTypes, type];
    }
    this.onFilterChange();
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedTypes = [];
    this.selectedDistrict = '';
    this.selectedSubCategory = '';
    this.selectedSort = 'default';
    this.minRate = null;
    this.maxRate = null;
    this.onFilterChange();
  }

  goToDetail(id: number) { this.router.navigate(['/equipment', id]); }
  setPage(p: number) { this.currentPage.set(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  nextPage() { if (this.currentPage() < this.totalPages()) this.currentPage.update(p => p + 1); }
  prevPage() { if (this.currentPage() > 1) this.currentPage.update(p => p - 1); }
  minOf(a: number, b: number) { return Math.min(a, b); }

  getIcon(type: string) { return TYPE_ICONS[type] || '🔧'; }
  getImage(eq: Equipment): string { return eq.imageUrl || CATEGORY_IMAGES[eq.type] || CATEGORY_IMAGES['DEFAULT']; }
  getGradient(type: string) { return TYPE_GRADIENT[type] || 'linear-gradient(135deg,#F1F5F9,#E2E8F0)'; }
  getTypeBg(type: string) { return TYPE_BG[type] || '#F3F4F6'; }
  getTypeText(type: string) { return TYPE_TEXT[type] || '#374151'; }

  formatLocation(eq: Equipment): string {
    if (eq.location === eq.district) {
      const fallback = DISTRICT_CITIES[eq.district]?.[0] || eq.district;
      return `${fallback}, ${eq.district}`;
    }
    return `${eq.location}, ${eq.district}`;
  }

  toggleSave(eq: Equipment) {
    const saved = this.cart.toggleSave(eq);
    this.toast.show(
      saved ? `${eq.name} saved to shortlist!` : `${eq.name} removed from shortlist`,
      saved ? 'success' : 'info'
    );
  }
}
