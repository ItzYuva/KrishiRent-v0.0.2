import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast-item"
             [class.removing]="toast.removing"
             [class]="toast.type">
          <div class="toast-indicator"></div>
          <div class="toast-icon">{{ getIcon(toast.type) }}</div>
          <div class="toast-content">{{ toast.message }}</div>
          <button class="toast-close" (click)="toastService.dismiss(toast.id)">✕</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 12px;
      pointer-events: none;
    }
    .toast-item {
      pointer-events: auto;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1);
      display: flex;
      align-items: center;
      padding: 14px 16px;
      gap: 12px;
      min-width: 300px;
      max-width: 400px;
      transform: translateY(20px);
      opacity: 0;
      animation: slideUpFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      position: relative;
      overflow: hidden;
      border: 1px solid var(--border);
    }
    .toast-item.removing {
      animation: slideOutRightFade 0.3s ease-in forwards;
    }
    .toast-indicator {
      position: absolute;
      left: 0; top: 0; bottom: 0;
      width: 4px;
    }
    .toast-item.success .toast-indicator { background: #16a34a; }
    .toast-item.error .toast-indicator { background: #dc2626; }
    .toast-item.warning .toast-indicator { background: #d97706; }
    .toast-item.info .toast-indicator { background: #2563eb; }

    .toast-icon {
      width: 24px; height: 24px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; font-weight: bold; flex-shrink: 0;
    }
    .toast-item.success .toast-icon { background: #dcfce7; color: #16a34a; }
    .toast-item.error .toast-icon { background: #fee2e2; color: #dc2626; }
    .toast-item.warning .toast-icon { background: #fef3c7; color: #d97706; }
    .toast-item.info .toast-icon { background: #dbeafe; color: #2563eb; }

    .toast-content {
      flex: 1;
      font-size: 14px;
      font-weight: 500;
      color: #1e293b;
      font-family: 'Inter', sans-serif;
    }
    .toast-close {
      background: transparent;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      border-radius: 4px;
      transition: all 0.2s;
    }
    .toast-close:hover {
      background: #f1f5f9;
      color: #475569;
    }

    @keyframes slideUpFade {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    @keyframes slideOutRightFade {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(20px); opacity: 0; pointer-events: none; }
    }
  `]
})
export class ToastComponent {
  constructor(public toastService: ToastService) { }
  getIcon(type: string) {
    const map: any = { success: '✓', error: '✕', warning: '!', info: 'i' };
    return map[type] || map.info;
  }
}
