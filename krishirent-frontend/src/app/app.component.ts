import { Component, inject } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { ToastComponent } from './components/toast/toast.component';
import { ServerOfflineComponent } from './components/server-offline/server-offline.component';
import { ConfirmComponent } from './components/confirm/confirm.component';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, ToastComponent, ServerOfflineComponent, ConfirmComponent, CommonModule],
  template: `
    <app-server-offline />
    <app-toast />
    <app-confirm />

    @if (!isAuthRoute) {
      <app-navbar />
    }

    <main>
      <router-outlet />
    </main>

    @if (!isDashboardRoute && !isAuthRoute) {
      <app-footer />
    }
  `,
  styles: [`
    main { min-height: 100vh; background: var(--bg-primary); }
  `]
})
export class AppComponent {
  private router = inject(Router);
  isDashboardRoute = false;
  isAuthRoute = false;

  constructor() {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => {
      const url = e.urlAfterRedirects || e.url;
      this.isDashboardRoute = url.startsWith('/farmer') || url.startsWith('/owner') || url.startsWith('/admin');
      this.isAuthRoute = url.startsWith('/auth');
    });
  }
}
