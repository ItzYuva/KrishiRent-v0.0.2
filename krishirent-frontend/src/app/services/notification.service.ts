import { Injectable, signal, computed, effect } from '@angular/core';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { Booking } from '../models/equipment.model';
import { Router } from '@angular/router';
import { MockDataService } from './mock-data.service';

export interface AppNotification {
    id: string;
    userId: number;
    type: 'REVIEW_REMINDER' | 'SYSTEM';
    title: string;
    message: string;
    isRead: boolean;
    actionUrl?: string;
    actionQueryParams?: any;
    createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
    private _notifications = signal<AppNotification[]>([]);

    notifications = computed(() => this._notifications());
    unreadCount = computed(() => this.getUserNotifications().filter(n => !n.isRead).length);

    constructor(private api: ApiService, private auth: AuthService, private router: Router, private mock: MockDataService) {
        // Load from local storage on boot
        this.loadFromStorage();

        // Check for completed bookings whenever auth status changes or regularly
        this.detectCompletedBookings();

        // Periodically re-check every minute just in case a booking expires while they are in the app
        setInterval(() => this.detectCompletedBookings(), 60000);
    }

    private loadFromStorage() {
        try {
            const stored = localStorage.getItem('kr_notifications');
            if (stored) {
                this._notifications.set(JSON.parse(stored));
            } else {
                this.seedDummyNotifications();
            }
        } catch { }
    }

    private seedDummyNotifications() {
        const dummyNotifications: AppNotification[] = [
            {
                id: 'd1', userId: 2, type: 'SYSTEM',
                title: 'Booking Confirmed!',
                message: 'Your booking for John Deere 5310 Tractor has been confirmed by the owner.',
                isRead: false, actionUrl: '/farmer', actionQueryParams: { tab: 'bookings' },
                createdAt: new Date().toISOString()
            },
            {
                id: 'd2', userId: 3, type: 'SYSTEM',
                title: 'Review Requested',
                message: 'Asking for ratings! Your booking for Kubota DC-70 Harvester has completed.',
                isRead: false, actionUrl: '/equipment/3', actionQueryParams: { reviewMode: 'true', bookingId: 2 },
                createdAt: new Date().toISOString()
            },
            {
                id: 'd3', userId: 4, type: 'SYSTEM',
                title: 'New Booking Request',
                message: 'A farmer requested to book your Mahindra 575 DI Tractor. Please review.',
                isRead: false, actionUrl: '/owner', actionQueryParams: { tab: 'bookings' },
                createdAt: new Date().toISOString()
            },
            {
                id: 'd4', userId: 5, type: 'SYSTEM',
                title: 'New Booking Request',
                message: 'A farmer requested to book your Kirloskar 5HP Electric Pump. Please review.',
                isRead: false, actionUrl: '/owner', actionQueryParams: { tab: 'bookings' },
                createdAt: new Date().toISOString()
            }
        ];
        this._notifications.set(dummyNotifications);
        this.persist();
    }

    private persist() {
        localStorage.setItem('kr_notifications', JSON.stringify(this._notifications()));
    }

    public detectCompletedBookings() {
        const user = this.auth.user();
        if (!user || user.role !== 'FARMER') return;

        this.api.getBookingsByFarmer(user.id).subscribe((apiBookings: Booking[]) => {
            const mockBookings = this.mock.getBookings().filter(b => Number(b.farmerId) === Number(user.id));
            const allBookings = [...apiBookings, ...mockBookings];

            // Deduplicate across API and Mock using Sets
            const uniqueBookings = Array.from(new Map(allBookings.map(item => [item.id, item])).values());

            const now = new Date();
            // Look for bookings that are completed OR past their end time
            const completedBookings = uniqueBookings.filter(b =>
                (b.status === 'COMPLETED' || new Date(b.endTime) < now) &&
                b.status !== 'CANCELLED'
            );

            // We need to see if we already generated a notification for this booking
            const generatedKeys = this.getGeneratedReviewKeys();

            let addedNew = false;
            completedBookings.forEach(b => {
                const key = `booking_review_${b.id}`;

                // Check if we already notified or if the user already reviewed it
                if (!generatedKeys.includes(key) && !this.hasUserReviewed(b.id)) {
                    this.createNotification({
                        userId: user.id,
                        type: 'REVIEW_REMINDER',
                        title: 'Renting Timeline Completed',
                        message: `Your renting timeline for ${b.equipmentName} has completed. Please leave a review!`,
                        actionUrl: `/equipment/${b.equipmentId}`,
                        actionQueryParams: { reviewMode: 'true', bookingId: b.id }
                    });
                    generatedKeys.push(key);
                    addedNew = true;
                }
            });

            if (addedNew) {
                localStorage.setItem('kr_notified_reviews', JSON.stringify(generatedKeys));
            }
        });
    }

    private getGeneratedReviewKeys(): string[] {
        try {
            const stored = localStorage.getItem('kr_notified_reviews');
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    }

    private hasUserReviewed(bookingId: number): boolean {
        try {
            const stored = localStorage.getItem(`kr_review_submitted_${bookingId}`);
            return stored === 'true';
        } catch {
            return false;
        }
    }

    markAsReviewed(bookingId: number) {
        localStorage.setItem(`kr_review_submitted_${bookingId}`, 'true');
        // Also remove the notification
        this._notifications.update(list => list.filter(n => !(n.type === 'REVIEW_REMINDER' && n.actionQueryParams?.bookingId === bookingId)));
        this.persist();
    }

    createNotification(notif: Omit<AppNotification, 'id' | 'isRead' | 'createdAt'>) {
        const newNotif: AppNotification = {
            ...notif,
            id: Math.random().toString(36).substring(2, 9),
            isRead: false,
            createdAt: new Date().toISOString()
        };

        this._notifications.update(list => [newNotif, ...list]);
        this.persist();
    }

    markAsRead(id: string) {
        this._notifications.update(list =>
            list.map(n => n.id === id ? { ...n, isRead: true } : n)
        );
        this.persist();
    }

    markAllAsRead() {
        const user = this.auth.user();
        if (!user) return;
        this._notifications.update(list =>
            list.map(n => n.userId === user.id ? { ...n, isRead: true } : n)
        );
        this.persist();
    }

    // Gets notifications for the currently logged in user
    getUserNotifications() {
        const user = this.auth.user();
        if (!user) return [];
        return this._notifications().filter(n => n.userId === user.id);
    }

    handleNotificationClick(notif: AppNotification) {
        this.markAsRead(notif.id);
        if (notif.actionUrl) {
            this.router.navigate([notif.actionUrl], { queryParams: notif.actionQueryParams });
        }
    }
}
