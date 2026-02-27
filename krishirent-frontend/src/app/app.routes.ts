import { Routes } from '@angular/router';
import { authGuard, preventAdminGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
  { path: 'auth', loadComponent: () => import('./pages/auth/auth.component').then(m => m.AuthComponent) },
  { path: 'equipment', loadComponent: () => import('./pages/equipment-browse/equipment-browse.component').then(m => m.EquipmentBrowseComponent) },
  { path: 'equipment/:id', loadComponent: () => import('./pages/equipment-detail/equipment-detail.component').then(m => m.EquipmentDetailComponent) },
  { path: 'farmer', loadComponent: () => import('./pages/farmer/farmer.component').then(m => m.FarmerComponent), canActivate: [authGuard], data: { roles: ['FARMER'] } },
  { path: 'owner/agreement', loadComponent: () => import('./pages/owner-agreement/owner-agreement.component').then(m => m.OwnerAgreementComponent), canActivate: [authGuard], data: { roles: ['OWNER'] } },
  { path: 'owner', loadComponent: () => import('./pages/agent/agent.component').then(m => m.AgentComponent), canActivate: [authGuard], data: { roles: ['OWNER'] } },
  { path: 'admin', loadComponent: () => import('./pages/admin/admin.component').then(m => m.AdminComponent), canActivate: [authGuard], data: { roles: ['ADMIN'] } },
  { path: 'bookings', loadComponent: () => import('./pages/bookings/bookings.component').then(m => m.BookingsComponent), canActivate: [authGuard] },
  { path: 'payment', loadComponent: () => import('./pages/payment/payment.component').then(m => m.PaymentComponent), canActivate: [authGuard] },
  { path: 'saved', loadComponent: () => import('./pages/cart/cart.component').then(m => m.CartComponent) },
  { path: 'cart', redirectTo: 'saved', pathMatch: 'full' },
  { path: 'join-us', loadComponent: () => import('./pages/join-us/join-us.component').then(m => m.JoinUsComponent) },
  { path: 'about', loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent) },
  { path: 'contact', loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent) },
  { path: 'chat', loadComponent: () => import('./pages/chat/chat.component').then(m => m.ChatComponent), canActivate: [authGuard], data: { roles: ['OWNER', 'FARMER'] } },
  { path: 'pricing', loadComponent: () => import('./pages/pricing/pricing.component').then(m => m.PricingComponent) },
  { path: '**', redirectTo: '' }
];
