import { Injectable, signal, computed, Injector, inject } from '@angular/core';
import { User, UserRole } from '../models/equipment.model';
import { CartService } from './cart.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser = signal<User | null>(null);
  private injector = inject(Injector);

  user = this.currentUser.asReadonly();
  isLoggedIn = computed(() => this.currentUser() !== null);
  userRole = computed<UserRole | null>(() => {
    const u = this.currentUser();
    return u ? (u.role as UserRole) : null;
  });

  constructor() {
    const stored = localStorage.getItem('krishirent_user');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Validate essential fields before accepting
        if (parsed && parsed.id && parsed.role && !parsed.__apiError) {
          this.currentUser.set(parsed);
        } else {
          localStorage.removeItem('krishirent_user');
        }
      } catch {
        localStorage.removeItem('krishirent_user');
      }
    }
  }

  login(user: User) {
    // Only store valid user objects
    if (!user || !user.id || !user.role || (user as any).__apiError) {
      console.warn('Attempted to login with invalid user object:', user);
      return;
    }
    this.currentUser.set(user);
    localStorage.setItem('krishirent_user', JSON.stringify(user));
    // Sync saved equipment list for this user
    this.syncSavedList(user.id);
  }

  logout() {
    this.currentUser.set(null);
    localStorage.removeItem('krishirent_user');
    // Switch saved list to guest
    this.syncSavedList(undefined);
  }

  hasRole(role: UserRole): boolean {
    return this.userRole() === role;
  }

  /** Lazily sync the cart/saved list to avoid circular DI */
  private syncSavedList(userId?: number) {
    try {
      const cart = this.injector.get(CartService);
      cart.syncForUser(userId);
    } catch { }
  }
}
