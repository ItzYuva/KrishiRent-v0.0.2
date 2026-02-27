import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { ConfirmService } from '../../services/confirm.service';
import { CATEGORY_IMAGES } from '../../models/equipment.model';

const TYPE_ICONS: Record<string, string> = {
  TRACTOR: '🚜', HARVESTER: '🌾', PUMP: '⛽', PLOUGH: '⚙️',
  SEEDER: '🌱', SPRAYER: '💦', THRESHER: '🏭', IRRIGATION: '💧'
};
const TYPE_GRADIENT: Record<string, string> = {
  TRACTOR: 'linear-gradient(135deg,#FEF3C7,#FDE68A)', HARVESTER: 'linear-gradient(135deg,#FEE2E2,#FECACA)',
  PUMP: 'linear-gradient(135deg,#DBEAFE,#BFDBFE)', PLOUGH: 'linear-gradient(135deg,#E7E5E4,#D6D3D1)',
  SEEDER: 'linear-gradient(135deg,#D1FAE5,#A7F3D0)', SPRAYER: 'linear-gradient(135deg,#EDE9FE,#DDD6FE)',
  THRESHER: 'linear-gradient(135deg,#FCE7F3,#FBCFE8)', IRRIGATION: 'linear-gradient(135deg,#CFFAFE,#A5F3FC)',
};

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="saved-page">
      <div class="container-app">

        <!-- Header -->
        <div class="page-header">
          <div class="header-left">
            <h1 class="page-title">
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="vertical-align: -3px;">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
              </svg>
              Saved Equipment
            </h1>
            <p class="page-subtitle">Your shortlisted equipment for quick access and comparison</p>
          </div>
          @if (cart.savedCount() > 0) {
            <button class="clear-all-btn" (click)="clearAll()">
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              Clear All
            </button>
          }
        </div>

        @if (cart.savedCount() > 0) {
          <!-- Count badge -->
          <div class="count-bar">
            <span class="count-badge">{{ cart.savedCount() }}</span>
            <span>equipment saved</span>
          </div>

          <!-- Equipment Grid -->
          <div class="saved-grid">
            @for (eq of cart.savedItems(); track eq.id) {
              <div class="saved-card" [class.unavailable]="eq.status !== 'AVAILABLE'">
                <!-- Image -->
                <div class="card-img" [style.background]="getGradient(eq.type)">
                    <img [src]="getImage(eq)" alt="Preview" style="width: 100%; height: 100%; object-fit: cover;" />
                  <span class="type-badge" style="z-index: 2;">{{ eq.type }}</span>
                  <button class="unsave-btn" (click)="$event.stopPropagation(); remove(eq.id)" title="Remove from saved">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                  </button>
                </div>

                <!-- Body -->
                <div class="card-body">
                  <div class="card-meta-row">
                    @if (eq.status !== 'AVAILABLE') {
                      <span class="status-tag warning">{{ eq.status }}</span>
                    } @else {
                      <span class="status-tag available">Available</span>
                    }
                  </div>
                  <h3 class="card-name">{{ eq.name }}</h3>
                  <div class="card-location">
                    <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    {{ eq.location }}, {{ eq.district }}
                  </div>

                  <!-- Owner -->
                  @if (eq.ownerName) {
                    <div class="card-owner">
                      <span class="owner-avatar">{{ eq.ownerName.charAt(0).toUpperCase() }}</span>
                      {{ eq.ownerName }}
                    </div>
                  }

                  <!-- Pricing -->
                  <div class="card-pricing">
                    <span class="price-main">₹{{ eq.hourlyRate | number }}<span class="price-unit">/hr</span></span>
                    <span class="price-dot">•</span>
                    <span class="price-daily">₹{{ (eq.hourlyRate * 8) | number }}/day</span>
                  </div>

                  <!-- Actions -->
                  <div class="card-actions">
                    <button class="btn btn-primary btn-sm" (click)="viewDetails(eq.id)">
                      View Details
                    </button>
                    <button class="btn btn-outline btn-sm remove-text-btn" (click)="remove(eq.id)">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>

        } @else {

          <!-- Empty State -->
          <div class="empty-state">
            <div class="empty-visual">
              <div class="empty-circle">
                <svg width="56" height="56" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="color: var(--primary);">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
                </svg>
              </div>
            </div>
            <h2>No saved equipment yet</h2>
            <p>Browse equipment and tap the <strong>❤️ Save</strong> button to bookmark items here for quick comparison and booking.</p>
            <div class="empty-actions">
              <a routerLink="/equipment" class="btn btn-primary">Browse Equipment</a>
              <a routerLink="/" class="btn btn-outline">Go Home</a>
            </div>

            <div class="tips-section">
              <h4>💡 Tips</h4>
              <ul>
                <li>Save multiple equipment to <strong>compare rates</strong> side by side</li>
                <li>Save equipment before planting season to <strong>book early</strong></li>
                <li>Saved items are stored locally on this device</li>
              </ul>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .saved-page {
      min-height: calc(100vh - var(--navbar-height));
      background: var(--bg-secondary);
      padding: 36px 0 80px;
    }

    /* Header */
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 8px;
    }
    .page-title {
      font-size: 28px;
      font-weight: 800;
      color: var(--text-primary);
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .page-subtitle {
      font-size: 15px;
      color: var(--text-muted);
    }
    .clear-all-btn {
      display: flex; align-items: center; gap: 6px;
      padding: 10px 18px;
      border: 1.5px solid #fca5a5;
      border-radius: var(--radius-md);
      background: #fef2f2;
      color: #dc2626;
      font-size: 13px; font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .clear-all-btn:hover { background: #fee2e2; border-color: #f87171; }

    /* Count */
    .count-bar {
      display: flex; align-items: center; gap: 8px;
      font-size: 14px; color: var(--text-secondary); margin-bottom: 24px;
    }
    .count-badge {
      background: var(--primary);
      color: var(--secondary);
      font-weight: 700; font-size: 13px;
      padding: 2px 10px;
      border-radius: 20px;
    }

    /* Grid */
    .saved-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }

    /* Card */
    .saved-card {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      transition: transform 0.2s, box-shadow 0.2s;
      display: flex;
      flex-direction: column;
    }
    .saved-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 32px rgba(0,0,0,0.08);
    }
    .saved-card.unavailable { opacity: 0.7; }

    .card-img {
      height: 160px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    .card-emoji { font-size: 56px; }
    .type-badge {
      position: absolute;
      top: 12px; left: 12px;
      background: rgba(0,0,0,0.55);
      color: #fff;
      font-size: 10px; font-weight: 700;
      padding: 4px 10px;
      border-radius: 20px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .unsave-btn {
      position: absolute;
      top: 10px; right: 10px;
      width: 36px; height: 36px;
      border-radius: 50%;
      background: rgba(255,255,255,0.92);
      border: none;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer;
      color: #ef4444;
      transition: all 0.2s;
      box-shadow: 0 2px 8px rgba(0,0,0,0.12);
    }
    .unsave-btn:hover { background: #fff; transform: scale(1.1); }

    .card-body {
      padding: 18px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .card-meta-row {
      display: flex; gap: 8px; margin-bottom: 8px;
    }
    .status-tag {
      font-size: 11px; font-weight: 700; text-transform: uppercase;
      padding: 3px 10px; border-radius: 20px; letter-spacing: 0.3px;
    }
    .status-tag.available { background: #dcfce7; color: #166534; }
    .status-tag.warning { background: #fef9c3; color: #854d0e; }

    .card-name {
      font-size: 17px; font-weight: 700; color: var(--text-primary);
      margin-bottom: 6px; line-height: 1.3;
    }
    .card-location {
      display: flex; align-items: center; gap: 4px;
      font-size: 13px; color: var(--text-muted);
      margin-bottom: 8px;
    }
    .card-owner {
      display: flex; align-items: center; gap: 6px;
      font-size: 13px; color: var(--text-secondary);
      margin-bottom: 12px;
    }
    .owner-avatar {
      width: 22px; height: 22px;
      border-radius: 50%;
      background: var(--primary-light);
      color: var(--primary-dark);
      font-size: 11px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
    }

    .card-pricing {
      display: flex; align-items: center; gap: 8px;
      margin-bottom: 16px;
    }
    .price-main {
      font-size: 18px; font-weight: 800; color: var(--text-primary);
    }
    .price-unit { font-size: 13px; font-weight: 400; color: var(--text-muted); }
    .price-dot { color: var(--border-strong); font-size: 12px; }
    .price-daily { font-size: 13px; color: var(--text-muted); font-weight: 500; }

    .card-actions {
      display: flex; gap: 8px; margin-top: auto;
    }
    .card-actions .btn {
      flex: 1; font-weight: 700; font-size: 13px;
      padding: 10px 16px;
    }
    .btn-sm {
      border-radius: var(--radius-sm);
    }
    .remove-text-btn {
      color: var(--text-muted) !important;
      border-color: var(--border) !important;
    }
    .remove-text-btn:hover {
      color: #dc2626 !important;
      border-color: #fca5a5 !important;
      background: #fef2f2 !important;
    }

    /* Empty State */
    .empty-state {
      text-align: center;
      max-width: 520px;
      margin: 60px auto 0;
      padding: 48px 32px;
      background: #fff;
      border: 1px dashed var(--border);
      border-radius: var(--radius-xl);
    }
    .empty-visual { margin-bottom: 24px; }
    .empty-circle {
      width: 100px; height: 100px;
      border-radius: 50%;
      background: var(--primary-light);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .empty-state h2 {
      font-size: 22px; font-weight: 700;
      color: var(--text-primary); margin-bottom: 12px;
    }
    .empty-state p {
      font-size: 15px; color: var(--text-secondary);
      line-height: 1.6; margin-bottom: 28px;
    }
    .empty-actions {
      display: flex; gap: 12px; justify-content: center;
      margin-bottom: 32px;
    }

    .tips-section {
      border-top: 1px solid var(--border);
      padding-top: 24px;
      text-align: left;
    }
    .tips-section h4 {
      font-size: 15px; font-weight: 700; color: var(--text-primary);
      margin-bottom: 12px;
    }
    .tips-section ul {
      list-style: none; padding: 0; margin: 0;
    }
    .tips-section li {
      font-size: 14px; color: var(--text-secondary);
      padding: 6px 0 6px 20px;
      position: relative; line-height: 1.5;
    }
    .tips-section li::before {
      content: '✓';
      position: absolute; left: 0;
      color: var(--primary-dark); font-weight: 700;
    }

    @media (max-width: 768px) {
      .saved-page { padding: 20px 0 60px; }
      .page-header { flex-direction: column; gap: 12px; }
      .saved-grid { grid-template-columns: 1fr; }
      .empty-state { margin: 32px 16px 0; padding: 32px 20px; }
    }
  `]
})
export class CartComponent {
  cart = inject(CartService);
  private router = inject(Router);
  private confirm = inject(ConfirmService);

  getIcon(type: string) { return TYPE_ICONS[type] || '🔧'; }
  getImage(eq: any): string { return eq.imageUrl || CATEGORY_IMAGES[eq.type] || CATEGORY_IMAGES['DEFAULT']; }
  getGradient(type: string) { return TYPE_GRADIENT[type] || 'linear-gradient(135deg,#F1F5F9,#E2E8F0)'; }

  viewDetails(equipmentId: number) {
    this.router.navigate(['/equipment', equipmentId]);
  }

  remove(equipmentId: number) {
    const eq = this.cart.savedItems().find(e => e.id === equipmentId);
    this.confirm.ask({
      title: 'Remove from Saved',
      message: `Are you sure you want to remove "${eq?.name || 'this equipment'}" from your saved list?`,
      confirmText: 'Yes, Remove',
      type: 'danger',
      onConfirm: () => {
        this.cart.removeFromSaved(equipmentId);
      }
    });
  }

  clearAll() {
    this.confirm.ask({
      title: 'Clear All Saved',
      message: `This will remove all ${this.cart.savedCount()} saved equipment from your list. Are you sure?`,
      confirmText: 'Clear All',
      type: 'danger',
      onConfirm: () => {
        this.cart.clearAll();
      }
    });
  }
}
