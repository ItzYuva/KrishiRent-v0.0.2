import { Component, HostListener, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { filter } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { CartService } from '../../services/cart.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar" [class.scrolled]="scrolled()">
      <div class="container-app">
        <div class="nav-inner">


          <!-- Logo -->
          <a (click)="navigateToHome()" class="nav-logo" style="cursor: pointer;">
            <span class="logo-icon">🌾</span>
            <span class="logo-text">KrishiRent</span>
          </a>

          <!-- Desktop nav links -->
          <div class="nav-links">
            <a routerLink="/equipment" routerLinkActive="active" class="nav-link">Equipments</a>
            @if (auth.hasRole('OWNER')) {
              <a routerLink="/pricing" routerLinkActive="active" class="nav-link">Pricing</a>
            }
            @if (!auth.hasRole('ADMIN')) {
              @if (!auth.hasRole('OWNER')) {
                <a routerLink="/join-us" routerLinkActive="active" class="nav-link">Join Us</a>
              }
              <a routerLink="/about" routerLinkActive="active" class="nav-link">About Us</a>
              <a routerLink="/contact" routerLinkActive="active" class="nav-link">Contact Us</a>
            }
            @if (auth.hasRole('OWNER')) {
              <a (click)="navigateOwner()" class="nav-link" style="cursor:pointer;">My Dashboard</a>
            }
            @if (auth.hasRole('ADMIN')) {
              <a routerLink="/admin" [queryParams]="{tab: 'overview'}" class="nav-link" style="cursor:pointer;">Dashboard</a>
            }
          </div>

          <!-- Desktop right actions -->
          <div class="nav-actions">
            @if (!auth.hasRole('ADMIN') && !auth.hasRole('OWNER')) {
              <a routerLink="/saved" class="cart-btn" aria-label="Saved Equipment" title="Saved Equipment">
                <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
                </svg>
                @if (cart.savedCount() > 0) {
                  <span class="cart-badge">{{ cart.savedCount() }}</span>
                }
              </a>
            }

            @if (auth.isLoggedIn()) {
              <div class="notif-wrapper">
                <button class="notif-btn" (click)="notifOpen.set(!notifOpen()); profileOpen.set(false)">
                  <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                  </svg>
                  @if (notif.getUserNotifications().length > 0) {
                    <span class="notif-badge">{{ notif.getUserNotifications().length }}</span>
                  }
                </button>
                @if (notifOpen()) {
                  <div class="notif-dropdown">
                    <div class="notif-header">
                      <span>Notifications</span>
                      @if (notif.unreadCount() > 0) {
                        <button class="mark-read-btn" (click)="notif.markAllAsRead()">Mark all as read</button>
                      }
                    </div>
                    <div class="notif-list">
                      @if (notif.getUserNotifications().length === 0) {
                        <div class="notif-empty">You have no new notifications.</div>
                      }
                      @for (n of notif.getUserNotifications(); track n.id) {
                        <div class="notif-item" [class.unread]="!n.isRead" (click)="notif.handleNotificationClick(n); notifOpen.set(false)">
                          <div class="notif-icon">🌟</div>
                          <div class="notif-content">
                            <div class="notif-title">{{ n.title }}</div>
                            <div class="notif-message">{{ n.message }}</div>
                            <div class="notif-time">Just now</div>
                          </div>
                          @if (!n.isRead) { <div class="notif-dot"></div> }
                        </div>
                      }
                    </div>
                  </div>
                  <div class="dropdown-backdrop" (click)="notifOpen.set(false)"></div>
                }
              </div>
            }

            @if (auth.isLoggedIn()) {
              <div class="profile-wrapper">
                <button class="profile-btn" (click)="profileOpen.set(!profileOpen()); notifOpen.set(false)">
                  <div class="profile-avatar">{{ (auth.user()?.fullName || auth.user()?.email || '?').charAt(0).toUpperCase() }}</div>
                  <div class="profile-info">
                    <span class="profile-name">{{ (auth.user()?.fullName || auth.user()?.email || 'User').split(' ')[0] }}</span>
                    <span class="profile-role">{{ displayRole(auth.user()?.role || '') }}</span>
                  </div>
                  <svg class="chevron" [class.open]="profileOpen()" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                </button>

                @if (profileOpen()) {
                  <div class="profile-dropdown" (click)="profileOpen.set(false)">
                    <div class="dropdown-header">
                      <div class="dropdown-avatar">{{ (auth.user()?.fullName || auth.user()?.email || '?').charAt(0).toUpperCase() }}</div>
                      <div class="dropdown-user">
                        <span class="dropdown-name">{{ auth.user()?.fullName || auth.user()?.email || 'User' }}</span>
                        <span class="dropdown-email">{{ auth.user()?.email || '' }}</span>
                      </div>
                    </div>
                    <div class="dropdown-divider"></div>

                    @if (auth.hasRole('FARMER')) {
                      <a routerLink="/farmer" [queryParams]="{tab: 'overview'}" class="dropdown-item">
                        <span class="item-icon">📊</span> Dashboard
                      </a>
                      <a routerLink="/farmer" [queryParams]="{tab: 'bookings'}" class="dropdown-item">
                        <span class="item-icon">📋</span> My Rentals
                      </a>
                      <a routerLink="/farmer" [queryParams]="{tab: 'profile'}" class="dropdown-item">
                        <span class="item-icon">⚙️</span> Profile Settings
                      </a>
                    }

                    @if (auth.hasRole('OWNER')) {
                      <a (click)="navigateOwner('overview')" class="dropdown-item" style="cursor:pointer;">
                        <span class="item-icon">📊</span> Dashboard
                      </a>
                      <a (click)="navigateOwner('fleet')" class="dropdown-item" style="cursor:pointer;">
                        <span class="item-icon">🚜</span> My Listings
                      </a>
                      <a (click)="navigateOwner('bookings')" class="dropdown-item" style="cursor:pointer;">
                        <span class="item-icon">📋</span> Bookings
                      </a>
                      <a (click)="navigateOwner('profile')" class="dropdown-item" style="cursor:pointer;">
                        <span class="item-icon">⚙️</span> Profile Settings
                      </a>
                    }

                    @if (auth.hasRole('ADMIN')) {
                      <a routerLink="/admin" [queryParams]="{tab: 'overview'}" class="dropdown-item">
                        <span class="item-icon">📈</span> Dashboard
                      </a>
                      <a routerLink="/admin" [queryParams]="{tab: 'users'}" class="dropdown-item">
                        <span class="item-icon">👥</span> Users
                      </a>
                      <a routerLink="/admin" [queryParams]="{tab: 'equipment'}" class="dropdown-item">
                        <span class="item-icon">🚜</span> Equipment
                      </a>
                      <a routerLink="/admin" [queryParams]="{tab: 'bookings'}" class="dropdown-item">
                        <span class="item-icon">📋</span> Bookings
                      </a>
                      <a routerLink="/admin" [queryParams]="{tab: 'payments'}" class="dropdown-item">
                        <span class="item-icon">💰</span> Finances
                      </a>
                      <a routerLink="/admin" [queryParams]="{tab: 'system'}" class="dropdown-item">
                        <span class="item-icon">⚙️</span> System Health
                      </a>
                    }

                    <div class="dropdown-divider"></div>
                    <button class="dropdown-item logout-item" (click)="logout()">
                      <span class="item-icon">🚪</span> Sign Out
                    </button>
                  </div>
                  <div class="dropdown-backdrop" (click)="profileOpen.set(false)"></div>
                }
              </div>
            } @else {
              <a routerLink="/auth" [queryParams]="getAuthQueryParams()" class="btn btn-outline-nav">Login</a>
              <a routerLink="/auth" [queryParams]="getAuthQueryParams('register')" class="btn btn-primary btn-sm">Register Free</a>
            }
          </div>

          <!-- Mobile menu button -->
          <button class="mobile-menu-btn" (click)="mobileOpen.set(!mobileOpen())" aria-label="Toggle menu">
            @if (mobileOpen()) {
              <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            } @else {
              <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
            }
          </button>
        </div>

        <!-- Mobile dropdown -->
        @if (mobileOpen()) {
          <div class="mobile-menu">
            @if (!auth.hasRole('ADMIN')) {
              <a routerLink="/equipment" (click)="mobileOpen.set(false)" class="mobile-link">Equipments</a>
              @if (!auth.hasRole('OWNER')) {
                <a routerLink="/join-us" (click)="mobileOpen.set(false)" class="mobile-link">Join Us</a>
              }
              <a routerLink="/about" (click)="mobileOpen.set(false)" class="mobile-link">About Us</a>
              <a routerLink="/contact" (click)="mobileOpen.set(false)" class="mobile-link">Contact Us</a>
            }
            @if (auth.isLoggedIn()) {
              @if (auth.hasRole('FARMER')) {
                <a routerLink="/farmer" (click)="mobileOpen.set(false)" class="mobile-link">Dashboard</a>
                <a routerLink="/farmer" [queryParams]="{tab: 'bookings'}" (click)="mobileOpen.set(false)" class="mobile-link sub">My Bookings</a>
                <a routerLink="/farmer" [queryParams]="{tab: 'payments'}" (click)="mobileOpen.set(false)" class="mobile-link sub">Payments</a>
                <a routerLink="/farmer" [queryParams]="{tab: 'profile'}" (click)="mobileOpen.set(false)" class="mobile-link sub">Profile</a>
              }
              @if (auth.hasRole('OWNER')) {
                <a (click)="mobileOpen.set(false); navigateOwner()" class="mobile-link" style="cursor:pointer;">Dashboard</a>
                <a (click)="mobileOpen.set(false); navigateOwner('fleet')" class="mobile-link sub" style="cursor:pointer;">My Fleet</a>
                <a (click)="mobileOpen.set(false); navigateOwner('bookings')" class="mobile-link sub" style="cursor:pointer;">Bookings</a>
                <a (click)="mobileOpen.set(false); navigateOwner('earnings')" class="mobile-link sub" style="cursor:pointer;">Earnings</a>
              }
              @if (auth.hasRole('ADMIN')) {
                <a routerLink="/admin" (click)="mobileOpen.set(false)" class="mobile-link">Dashboard</a>
              }
              <div class="mobile-divider"></div>
              <button (click)="logout(); mobileOpen.set(false)" class="mobile-link logout-mobile">Sign Out</button>
            } @else {
              <div class="mobile-auth-btns">
                <a routerLink="/auth" [queryParams]="getAuthQueryParams()" (click)="mobileOpen.set(false)" class="btn btn-outline btn-block">Login</a>
                <a routerLink="/auth" [queryParams]="getAuthQueryParams('register')" (click)="mobileOpen.set(false)" class="btn btn-primary btn-block">Register</a>
              </div>
            }
          </div>
        }
      </div>
    </nav>
    <div style="height: var(--navbar-height);"></div>
  `,
  styles: [`
    .navbar {
      position: fixed;
      top: 0; left: 0; right: 0;
      z-index: 100;
      background: rgba(255,255,255,0.97);
      border-bottom: 1px solid var(--border);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      transition: box-shadow 0.2s;
      height: var(--navbar-height);
    }
    .navbar.scrolled {
      box-shadow: var(--shadow-md);
    }
    .nav-inner {
      display: flex;
      align-items: center;
      height: var(--navbar-height);
      gap: 16px;
    }

    /* Back Button */
    .back-btn {
      display: flex; align-items: center; justify-content: center;
      width: 36px; height: 36px;
      border-radius: 50%;
      border: 1px solid var(--border);
      background: #fff;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.2s;
      flex-shrink: 0;
    }
    .back-btn:hover {
      background: var(--bg-secondary);
      color: var(--text-primary);
      border-color: var(--text-muted);
    }

    .nav-logo {
      display: flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      flex-shrink: 0;
    }
    .logo-icon { font-size: 24px; }
    .logo-text {
      font-family: var(--font-heading);
      font-size: 20px; font-weight: 700;
      color: var(--primary-dark);
    }
    .nav-links {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 32px;
      flex: 1;
      padding-left: 8px;
    }
    .nav-link {
      font-size: 15px;
      font-weight: 500;
      color: var(--text-secondary);
      text-decoration: none;
      transition: color 0.2s;
      position: relative;
      padding-bottom: 2px;
    }
    .nav-link:hover { color: var(--text-primary); }
    .nav-link.active {
      color: var(--primary-dark);
      font-weight: 600;
    }
    .nav-link.active::after {
      content: '';
      position: absolute;
      bottom: -2px; left: 0; right: 0;
      height: 2px;
      background: var(--primary);
      border-radius: 2px;
    }
    .cart-btn {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-secondary);
      transition: color 0.2s;
      margin-right: 12px;
    }
    .cart-btn:hover { color: var(--text-primary); }
    .cart-badge {
      position: absolute;
      top: -8px; right: -10px;
      background: var(--primary);
      color: var(--primary-dark);
      font-size: 10px; font-weight: 700;
      width: 18px; height: 18px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      border: 2px solid #fff;
    }
    .notif-wrapper { position: relative; margin-right: 12px; display: flex; align-items: center; }
    .notif-btn {
      position: relative; display: flex; align-items: center; justify-content: center;
      width: 36px; height: 36px; border-radius: 50%;
      background: none; border: none; cursor: pointer; color: var(--text-secondary);
      transition: all 0.2s;
    }
    .notif-btn:hover { background: var(--bg-secondary); color: var(--primary-dark); }
    .notif-badge {
      position: absolute; top: 0px; right: 0px;
      background: var(--primary); color: var(--primary-dark);
      font-size: 10px; font-weight: 700;
      width: 16px; height: 16px; display: flex; align-items: center; justify-content: center;
      border-radius: 50%; border: 2px solid #fff;
    }
    .notif-dropdown {
      position: absolute; top: calc(100% + 12px); right: -10px;
      width: 320px; background: #fff; border-radius: var(--radius-lg);
      box-shadow: 0 10px 40px rgba(0,0,0,0.1); border: 1px solid var(--border);
      z-index: 1000; animation: dropdownSlide 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      overflow: hidden; max-height: 400px; display: flex; flex-direction: column;
    }
    .notif-header {
      padding: 12px 16px; border-bottom: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: center;
      font-weight: 700; font-size: 14px; background: var(--bg-secondary);
    }
    .mark-read-btn { background: none; border: none; font-size: 12px; color: var(--primary); cursor: pointer; }
    .mark-read-btn:hover { text-decoration: underline; }
    .notif-list { display: flex; flex-direction: column; overflow-y: auto; }
    .notif-item {
      padding: 12px 16px; display: flex; gap: 12px; align-items: flex-start;
      border-bottom: 1px solid var(--border); cursor: pointer; transition: background 0.2s; text-align: left;
    }
    .notif-item:hover { background: var(--bg-secondary); }
    .notif-item.unread { background: #f0fdf4; }
    .notif-icon { flex-shrink: 0; font-size: 18px; width: 32px; height: 32px; background: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
    .notif-content { flex: 1; display: flex; flex-direction: column; gap: 4px; }
    .notif-title { font-size: 13px; font-weight: 700; color: var(--text-primary); }
    .notif-message { font-size: 12px; color: var(--text-secondary); line-height: 1.4; }
    .notif-time { font-size: 11px; color: var(--text-muted); padding-top: 4px;}
    .notif-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--primary); flex-shrink: 0; margin-top: 6px; }
    .notif-empty { padding: 32px 16px; text-align: center; color: var(--text-muted); font-size: 13px; }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .btn-outline-nav {
      display: inline-flex; align-items: center; justify-content: center;
      padding: 8px 18px;
      border: 1.5px solid var(--border);
      border-radius: var(--radius-sm);
      font-size: 14px; font-weight: 600;
      color: var(--text-primary);
      text-decoration: none;
      background: transparent;
      transition: all 0.2s;
    }
    .btn-outline-nav:hover { border-color: var(--primary); color: var(--primary); }

    /* Profile Button */
    .profile-wrapper { position: relative; }
    .profile-btn {
      display: flex; align-items: center; gap: 10px;
      padding: 6px 14px 6px 6px;
      background: #fff;
      border: 1.5px solid var(--border);
      border-radius: var(--radius-full);
      cursor: pointer;
      transition: all 0.2s;
    }
    .profile-btn:hover {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
    }
    .profile-avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 14px;
    }
    .profile-info { display: flex; flex-direction: column; text-align: left; }
    .profile-name { font-size: 13px; font-weight: 600; color: var(--text-primary); line-height: 1.2; }
    .profile-role { font-size: 11px; color: var(--primary-dark); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .chevron { transition: transform 0.2s; color: var(--text-muted); margin-left: 2px; }
    .chevron.open { transform: rotate(180deg); }

    /* Profile Dropdown */
    .dropdown-backdrop {
      position: fixed; inset: 0; z-index: 149;
    }
    .profile-dropdown {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      width: 260px;
      background: #fff;
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      z-index: 150;
      overflow: hidden;
      animation: dropdownSlide 0.15s ease-out;
    }
    @keyframes dropdownSlide {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .dropdown-header {
      display: flex; align-items: center; gap: 12px;
      padding: 16px;
    }
    .dropdown-avatar {
      width: 40px; height: 40px; border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 16px;
      flex-shrink: 0;
    }
    .dropdown-user { display: flex; flex-direction: column; min-width: 0; }
    .dropdown-name { font-size: 14px; font-weight: 700; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .dropdown-email { font-size: 12px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .dropdown-divider { height: 1px; background: var(--border); }
    .dropdown-item {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 16px;
      font-size: 14px; font-weight: 500;
      color: var(--text-secondary);
      text-decoration: none;
      border: none; background: none;
      width: 100%; text-align: left;
      cursor: pointer;
      transition: all 0.15s;
    }
    .dropdown-item:hover { background: var(--bg-secondary); color: var(--text-primary); }
    .item-icon { font-size: 16px; width: 20px; text-align: center; }
    .logout-item { color: #dc2626; }
    .logout-item:hover { background: #fef2f2; color: #991b1b; }

    .mobile-menu-btn {
      display: none;
      background: none; border: none; cursor: pointer;
      color: var(--text-primary); padding: 4px;
    }
    .mobile-menu {
      border-top: 1px solid var(--border);
      padding: 12px 0;
      background: white;
    }
    .mobile-link {
      display: block;
      padding: 12px 8px;
      font-size: 15px; font-weight: 500;
      color: var(--text-secondary);
      text-decoration: none;
      border: none; background: none;
      width: 100%; text-align: left; cursor: pointer;
      border-radius: var(--radius-sm);
      transition: all 0.15s;
    }
    .mobile-link:hover { background: var(--bg-secondary); color: var(--text-primary); }
    .mobile-link.sub { padding-left: 32px; font-size: 14px; color: var(--text-muted); }
    .mobile-link.sub:hover { color: var(--text-primary); }
    .logout-mobile { color: var(--error) !important; }
    .mobile-divider { height: 1px; background: var(--border); margin: 8px 0; }
    .mobile-auth-btns { display: flex; flex-direction: column; gap: 8px; padding: 8px 0; }
    @media (max-width: 768px) {
      .nav-links, .nav-actions { display: none; }
      .mobile-menu-btn { display: flex; }
      .back-btn { width: 32px; height: 32px; }
    }
  `]
})
export class NavbarComponent {
  scrolled = signal(false);
  mobileOpen = signal(false);
  profileOpen = signal(false);
  notifOpen = signal(false);
  isHomePage = signal(true);
  showBackBtn = signal(false);

  constructor(public auth: AuthService, public cart: CartService, public notif: NotificationService, private router: Router, private toast: ToastService, private location: Location) {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => {
      const url = (e.urlAfterRedirects || e.url).split('?')[0];
      this.isHomePage.set(url === '/' || url === '');
      // Only show back button on detail/nested pages, not on top-level nav pages
      const topLevelPages = ['/', '', '/equipment', '/join-us', '/about', '/contact', '/owner', '/owner/agreement'];
      const isTopLevel = topLevelPages.includes(url);
      this.showBackBtn.set(!isTopLevel);
    });
  }

  getAuthQueryParams(mode?: string) {
    const params: any = { returnUrl: this.router.url.split('?')[0] };
    if (mode) params.mode = mode;
    return params;
  }

  @HostListener('window:scroll') onScroll() { this.scrolled.set(window.scrollY > 20); }

  @HostListener('document:keydown.escape') onEsc() { this.profileOpen.set(false); }

  navigateToHome() {
    if (this.auth.hasRole('ADMIN')) {
      this.router.navigate(['/admin'], { queryParams: { tab: 'overview' } });
    } else {
      this.router.navigate(['/']);
    }
  }

  displayRole(role: string): string {
    const map: Record<string, string> = { FARMER: 'Farmer', AGENT: 'Owner', OWNER: 'Owner', ADMIN: 'Admin' };
    return map[role] || role;
  }

  goBack() {
    this.location.back();
  }

  logout() {
    this.profileOpen.set(false);
    this.auth.logout();
    this.toast.show('Logged out successfully', 'info');
    this.router.navigate(['/']);
  }

  navigateOwner(tab?: string) {
    this.profileOpen.set(false);
    const userId = this.auth.user()?.id;
    const agreementSigned = userId ? localStorage.getItem(`kr_agreement_${userId}`) === 'true' : false;
    if (!agreementSigned) {
      this.toast.show('Please review and sign the owner agreement first.', 'info');
      this.router.navigate(['/owner/agreement']);
    } else {
      this.router.navigate(['/owner'], { queryParams: tab ? { tab } : {} });
    }
  }
}
