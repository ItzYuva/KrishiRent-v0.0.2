import { Injectable, signal } from '@angular/core';

export interface ConfirmData {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
    onConfirm: () => void;
    onCancel?: () => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
    currentConfirm = signal<ConfirmData | null>(null);

    ask(data: ConfirmData) {
        this.currentConfirm.set(data);
    }

    close() {
        this.currentConfirm.set(null);
    }
}
