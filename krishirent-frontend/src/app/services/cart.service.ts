import { Injectable, signal, computed, effect } from '@angular/core';
import { Equipment } from '../models/equipment.model';

@Injectable({ providedIn: 'root' })
export class CartService {
    private items = signal<Equipment[]>([]);

    /** All saved equipment (read-only) */
    savedItems = computed(() => this.items());

    /** Count of saved items */
    savedCount = computed(() => this.items().length);

    /** Legacy aliases — navbar & other components still reference these */
    cartItems = this.savedItems;
    cartCount = this.savedCount;

    constructor() {
        // On init, detect logged-in user from localStorage
        this.detectCurrentUser();
        this.loadFromStorage();
    }

    /** Detect the current user from AuthService's localStorage entry */
    private detectCurrentUser() {
        try {
            const stored = localStorage.getItem('krishirent_user');
            if (stored) {
                const user = JSON.parse(stored);
                if (user && user.id) {
                    this.currentUserId = user.id;
                }
            }
        } catch { }
    }

    /** Call this on login/logout to switch to the correct user's list and merge guest sessions */
    syncForUser(userId?: number) {
        // Step 1: Capture any progress the user made while browsing anonymously (as a guest)
        const currentGuestItems = this.currentUserId === null ? [...this.items()] : [];

        // Step 2: Switch the underlying database ID routing to the new User Profile
        this.currentUserId = userId ?? null;

        // Step 3: Load the persistent database history for this explicit User Profile
        this.loadFromStorage();

        // Step 4: Intelligent merge - if they just logged in, take what they did as a guest and sync it!
        if (userId !== null && currentGuestItems.length > 0) {
            // Use a Set to make deduplication mathematically instantaneous (O(1) lookup versus O(N))
            const existingIds = new Set(this.items().map(e => e.id));

            // Only port over items they don't already have saved
            const itemsToAdd = currentGuestItems.filter(e => !existingIds.has(e.id));

            if (itemsToAdd.length > 0) {
                this.items.update(list => [...list, ...itemsToAdd]);
                this.persist();
            }

            // Wipe the guest cache cleanly, now that the sync is verified
            localStorage.removeItem('kr_saved_guest');
        }
    }

    private currentUserId: number | null = null;

    private get storageKey(): string {
        return this.currentUserId
            ? `kr_saved_${this.currentUserId}`
            : 'kr_saved_guest';
    }

    /** Check if equipment is saved */
    isSaved(equipmentId: number): boolean {
        return this.items().some(e => e.id === equipmentId);
    }

    /** Toggle save/unsave — returns true if now saved, false if unsaved */
    toggleSave(equipment: Equipment): boolean {
        if (this.isSaved(equipment.id)) {
            this.removeFromSaved(equipment.id);
            return false;
        } else {
            this.addToSaved(equipment);
            return true;
        }
    }

    /** Save equipment to shortlist */
    addToSaved(equipment: Equipment) {
        if (this.isSaved(equipment.id)) return;
        this.items.update(list => [...list, equipment]);
        this.persist();
    }

    /** Remove from shortlist */
    removeFromSaved(equipmentId: number) {
        this.items.update(list => list.filter(e => e.id !== equipmentId));
        this.persist();
    }

    /** Clear all saved */
    clearAll() {
        this.items.set([]);
        this.persist();
    }

    /** Legacy — keeps backward compat */
    addToCart(equipment: Equipment) { this.addToSaved(equipment); }
    removeFromCart(id: number) { this.removeFromSaved(id); }
    clearCart() { this.clearAll(); }

    private persist() {
        try {
            const slim = this.items().map(e => ({
                id: e.id, name: e.name, type: e.type, description: e.description || '',
                hourlyRate: e.hourlyRate, location: e.location, district: e.district,
                imageUrl: e.imageUrl || '', ownerId: e.ownerId, ownerName: e.ownerName || null,
                status: e.status, createdAt: e.createdAt
            }));
            localStorage.setItem(this.storageKey, JSON.stringify(slim));
        } catch { }
    }

    private loadFromStorage() {
        try {
            // Migrate old cart format ({equipment, durationHours}[]) → Equipment[]
            const oldCart = localStorage.getItem('kr_cart');
            if (oldCart) {
                const parsed = JSON.parse(oldCart);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    const migrated: Equipment[] = parsed.map((item: any) => item.equipment ?? item);
                    this.items.set(migrated);
                    localStorage.removeItem('kr_cart');
                    this.persist();
                    return;
                }
                localStorage.removeItem('kr_cart');
            }

            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                const parsed = JSON.parse(saved);
                this.items.set(Array.isArray(parsed) ? parsed : []);
            } else {
                this.items.set([]);
            }
        } catch {
            this.items.set([]);
        }
    }
}
