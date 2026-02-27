import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmService } from '../../services/confirm.service';

@Component({
    selector: 'app-confirm',
    standalone: true,
    imports: [CommonModule],
    template: `
    @if (confirmService.currentConfirm(); as data) {
      <div class="confirm-overlay" (click)="cancel()">
        <div class="confirm-card" (click)="$event.stopPropagation()">
          <div class="confirm-icon-wrap" [class]="data.type || 'danger'">
            <span class="confirm-icon">{{ getIcon(data.type) }}</span>
          </div>
          <div class="confirm-content">
            <h3 class="confirm-title">{{ data.title }}</h3>
            <p class="confirm-message">{{ data.message }}</p>
          </div>
          <div class="confirm-actions">
            <button class="btn btn-outline" (click)="cancel()">{{ data.cancelText || 'Cancel' }}</button>
            <button class="btn" [class]="getBtnClass(data.type)" (click)="confirm()">{{ data.confirmText || 'Confirm' }}</button>
          </div>
        </div>
      </div>
    }
  `,
    styles: [`
    .confirm-overlay {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center; z-index: 10000;
      animation: fadeIn 0.2s ease-out;
    }
    .confirm-card {
      background: #fff; border-radius: var(--radius-lg); width: 100%; max-width: 400px;
      padding: 0; overflow: hidden; box-shadow: var(--shadow-lg); border: 1px solid var(--border);
      animation: slideUpScale 0.2s cubic-bezier(0.16, 1, 0.3, 1); margin: 0 20px;
    }
    .confirm-icon-wrap {
      display: flex; align-items: center; justify-content: center; padding: 24px 24px 0;
    }
    .confirm-icon {
      width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px;
    }
    .confirm-icon-wrap.danger .confirm-icon { background: #fee2e2; color: #dc2626; }
    .confirm-icon-wrap.warning .confirm-icon { background: #fef3c7; color: #d97706; }
    .confirm-icon-wrap.info .confirm-icon { background: #dbeafe; color: #2563eb; }

    .confirm-content { padding: 16px 24px 24px; text-align: center; }
    .confirm-title { font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px; font-family: 'Space Grotesk', sans-serif;}
    .confirm-message { font-size: 14px; color: var(--text-secondary); line-height: 1.5; }

    .confirm-actions {
      padding: 16px 24px; background: var(--bg-secondary); border-top: 1px solid var(--border);
      display: flex; gap: 12px; justify-content: flex-end;
    }
    .btn { flex: 1; padding: 10px 16px; border-radius: var(--radius-md); font-weight: 600; font-size: 14px; cursor: pointer; border: none; transition: all 0.2s;}
    .btn-outline { background: #fff; border: 1px solid var(--border); color: var(--text-secondary); }
    .btn-outline:hover { background: #f1f5f9; color: var(--text-primary); }
    .btn-danger { background: #dc2626; color: #fff; }
    .btn-danger:hover { background: #b91c1c; }
    .btn-warning { background: var(--primary); color: #fff; }
    .btn-warning:hover { background: var(--primary-dark); }
    .btn-info { background: #2563eb; color: #fff; }
    .btn-info:hover { background: #1d4ed8; }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUpScale { from { opacity: 0; transform: translateY(10px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
  `]
})
export class ConfirmComponent {
    confirmService = inject(ConfirmService);

    getIcon(type?: string) {
        if (type === 'warning') return '⚠️';
        if (type === 'info') return 'ℹ️';
        return '🗑️'; // default danger
    }

    getBtnClass(type?: string) {
        if (type === 'warning') return 'btn-warning';
        if (type === 'info') return 'btn-info';
        return 'btn-danger';
    }

    cancel() {
        const data = this.confirmService.currentConfirm();
        if (data && data.onCancel) data.onCancel();
        this.confirmService.close();
    }

    confirm() {
        const data = this.confirmService.currentConfirm();
        if (data) data.onConfirm();
        this.confirmService.close();
    }
}
