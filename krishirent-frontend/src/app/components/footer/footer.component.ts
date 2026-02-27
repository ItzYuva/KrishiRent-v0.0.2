import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="container-app">
        <div class="footer-main">
          <!-- Brand -->
          <div class="footer-brand">
            <div class="footer-logo">
              <span>🌾</span>
              <span class="logo-text">KrishiRent</span>
            </div>
            <p class="footer-tagline">Maharashtra's trusted agricultural equipment rental marketplace. Connecting farmers to the machinery they need.</p>
          </div>

          <!-- Quick Links -->
          <div class="footer-col">
            <h4>Quick Links</h4>
            @if (!auth.hasRole('ADMIN')) {
            <ul>
              <li><a routerLink="/">Home</a></li>
              <li><a routerLink="/equipment">Browse Equipment</a></li>
              <li><a routerLink="/auth">Login / Register</a></li>
            </ul>
            }
          </div>

          <!-- Equipment Types -->
          <div class="footer-col">
            <h4>Equipment</h4>
            @if (!auth.hasRole('ADMIN')) {
            <ul>
              <li><a routerLink="/equipment" [queryParams]="{type:'TRACTOR'}">🚜 Tractors</a></li>
              <li><a routerLink="/equipment" [queryParams]="{type:'HARVESTER'}">🌾 Harvesters</a></li>
              <li><a routerLink="/equipment" [queryParams]="{type:'PUMP'}">⛽ Pumps</a></li>
              <li><a routerLink="/equipment" [queryParams]="{type:'IRRIGATION'}">💧 Irrigation</a></li>
            </ul>
            }
          </div>

          <!-- Contact -->
          <div class="footer-col">
            <h4>Contact</h4>
            <ul>
              <li><span>📧 support&#64;krishirent.com</span></li>
              <li><span>📞 1800-123-4567</span></li>
              <li><span>📍 Pune, Maharashtra</span></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; 2026 KrishiRent. All rights reserved.</span>
          <span>Made with ☕ for Maharashtra 🚜</span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: var(--secondary);
      color: rgba(255,255,255,0.7);
      padding: 56px 0 0;
    }
    .footer-main {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 40px;
      margin-bottom: 40px;
    }
    .footer-logo {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
      font-size: 22px;
    }
    .footer-logo .logo-text {
      font-family: var(--font-heading);
      font-size: 20px; font-weight: 700;
      color: var(--primary);
    }
    .footer-tagline {
      font-size: 14px;
      line-height: 1.7;
      color: rgba(255,255,255,0.5);
      max-width: 280px;
    }
    .footer-col h4 {
      font-family: var(--font-heading);
      font-size: 14px; font-weight: 600;
      color: #fff; margin-bottom: 16px;
      text-transform: uppercase; letter-spacing: 0.5px;
    }
    .footer-col ul { list-style: none; display: flex; flex-direction: column; gap: 10px; }
    .footer-col ul a, .footer-col ul span {
      font-size: 14px; color: rgba(255,255,255,0.55);
      text-decoration: none; transition: color 0.2s;
    }
    .footer-col ul a:hover { color: var(--primary); }
    .footer-bottom {
      border-top: 1px solid rgba(255,255,255,0.08);
      padding: 20px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      color: rgba(255,255,255,0.4);
    }
    @media (max-width: 768px) {
      .footer-main { grid-template-columns: 1fr 1fr; }
      .footer-bottom { flex-direction: column; gap: 8px; text-align: center; }
    }
    @media (max-width: 480px) {
      .footer-main { grid-template-columns: 1fr; }
    }
  `]
})
export class FooterComponent {
  auth = inject(AuthService);
}
