import { Injectable, signal } from '@angular/core';
import { OwnerSubscription, OwnerPlanId, OwnerPlan, OWNER_PLANS } from '../models/equipment.model';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
    private readonly STORAGE_KEY = 'kr_owner_subscriptions';

    private subscriptions = signal<OwnerSubscription[]>([]);

    constructor() {
        this.load();
    }

    private load() {
        const defaults: OwnerSubscription[] = [
            { ownerId: 4, planId: 'STANDARD', startDate: '2026-01-08', renewalDate: '2026-02-08', status: 'ACTIVE' },
            { ownerId: 5, planId: 'FREE', startDate: '2026-01-09', renewalDate: '2026-02-09', status: 'ACTIVE' },
            { ownerId: 6, planId: 'FREE', startDate: '2026-02-01', renewalDate: '2026-03-01', status: 'ACTIVE' },
        ];
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            const saved: OwnerSubscription[] = stored ? JSON.parse(stored) : [];
            const merged = [...defaults];
            saved.forEach(s => {
                const idx = merged.findIndex(d => d.ownerId === s.ownerId);
                if (idx >= 0) merged[idx] = s; else merged.push(s);
            });
            this.subscriptions.set(merged);
        } catch { this.subscriptions.set(defaults); }
    }

    private save() {
        try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.subscriptions())); } catch { }
    }

    getSubscription(ownerId: number): OwnerSubscription | null {
        return this.subscriptions().find(s => s.ownerId === ownerId) ?? null;
    }

    getPlan(ownerId: number): OwnerPlan {
        const sub = this.getSubscription(ownerId);
        return OWNER_PLANS.find(p => p.id === (sub?.planId ?? 'FREE')) ?? OWNER_PLANS[0];
    }

    upgradePlan(ownerId: number, planId: OwnerPlanId): void {
        const today = new Date();
        const renewal = new Date(today);
        renewal.setMonth(renewal.getMonth() + 1);
        const newSub: OwnerSubscription = {
            ownerId,
            planId,
            startDate: today.toISOString().split('T')[0],
            renewalDate: renewal.toISOString().split('T')[0],
            status: 'ACTIVE'
        };
        const list = [...this.subscriptions()];
        const idx = list.findIndex(s => s.ownerId === ownerId);
        if (idx >= 0) list[idx] = newSub; else list.push(newSub);
        this.subscriptions.set(list);
        this.save();
    }

    canAddEquipment(ownerId: number, currentCount: number): boolean {
        const plan = this.getPlan(ownerId);
        if (plan.maxListings === -1) return true;
        return currentCount < plan.maxListings;
    }

    getAllSubscriptions(): OwnerSubscription[] {
        return this.subscriptions();
    }

    getMonthlySubscriptionRevenue(): number {
        return this.subscriptions()
            .filter(s => s.status === 'ACTIVE')
            .reduce((sum, s) => {
                const plan = OWNER_PLANS.find(p => p.id === s.planId);
                return sum + (plan?.price ?? 0);
            }, 0);
    }
}
