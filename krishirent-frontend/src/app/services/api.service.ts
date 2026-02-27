import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of, tap, map, delay } from 'rxjs';
import { Equipment, Booking, BookingRequest, User, UserRegisterRequest, UserLoginRequest, Payment, PaymentRequest } from '../models/equipment.model';
import { environment } from '../environment';
import { MockDataService } from './mock-data.service';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private apiUrl = environment.apiUrl;
  serverOffline = signal(false);

  constructor(private http: HttpClient) { }

  private handleError<T>(result?: T) {
    return (error: any): Observable<T> => {
      console.error('API Error:', error);
      if (error.status === 0) {
        this.serverOffline.set(true);
      }
      // Attach error message so callers can display it
      if (result === null || result === undefined) {
        const msg = error?.error?.message || error?.message || 'Unknown error';
        const enhanced = { __apiError: true, __errorMessage: msg } as any;
        return of(enhanced as T);
      }
      return of(result as T);
    };
  }

  // Helpers for Mock Data fallback
  private getLocalMockEquipment(): Equipment[] {
    try {
      const stored = localStorage.getItem('kr_mock_equipment');
      if (stored) return JSON.parse(stored);
    } catch (e) { }
    return [];
  }

  // Equipment
  getEquipment(): Observable<Equipment[]> {
    return this.http.get<Equipment[]>(`${this.apiUrl}/equipment`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Equipment[]>([])),
      map(results => {
        const locals = this.getLocalMockEquipment();
        return [...(results || []), ...locals];
      })
    );
  }

  getAllEquipment(): Observable<Equipment[]> {
    return this.http.get<Equipment[]>(`${this.apiUrl}/equipment/all`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Equipment[]>([])),
      map(results => {
        const locals = this.getLocalMockEquipment();
        return [...(results || []), ...locals];
      })
    );
  }

  getEquipmentByOwner(ownerId: number): Observable<Equipment[]> {
    return this.http.get<Equipment[]>(`${this.apiUrl}/equipment/owner/${ownerId}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Equipment[]>([])),
      map(results => {
        const locals = this.getLocalMockEquipment().filter(e => Number(e.ownerId) === Number(ownerId));
        return [...(results || []), ...locals];
      })
    );
  }

  getEquipmentById(id: number): Observable<Equipment | null> {
    return this.http.get<Equipment>(`${this.apiUrl}/equipment/${id}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Equipment | null>(null)),
      map(result => {
        if (!result || (result as any).__apiError) {
          const local = this.getLocalMockEquipment().find(e => e.id === id);
          if (local) return local;
        }
        return result;
      })
    );
  }

  getEquipmentByType(type: string): Observable<Equipment[]> {
    return this.http.get<Equipment[]>(`${this.apiUrl}/equipment/type/${type}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Equipment[]>([])),
      map(results => {
        const locals = this.getLocalMockEquipment().filter(e => e.type === type);
        return [...(results || []), ...locals];
      })
    );
  }

  createEquipment(equipment: Partial<Equipment>): Observable<Equipment | null> {
    return this.http.post<Equipment>(`${this.apiUrl}/equipment`, equipment).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Equipment | null>(null))
    );
  }

  updateEquipment(id: number, equipment: Partial<Equipment>): Observable<Equipment | null> {
    return this.http.put<Equipment>(`${this.apiUrl}/equipment/${id}`, equipment).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Equipment | null>(null))
    );
  }

  deleteEquipment(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/equipment/${id}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError(null))
    );
  }

  updateEquipmentStatus(id: number, status: string): Observable<Equipment | null> {
    return this.http.put<Equipment>(`${this.apiUrl}/equipment/${id}/status`, null, { params: { status } }).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Equipment | null>(null))
    );
  }

  searchEquipment(query: string): Observable<string[]> {
    return this.getEquipment().pipe(
      map(eqs => {
        if (!query) return [];
        const q = query.toLowerCase();
        const matches = eqs.filter(e => e.name.toLowerCase().includes(q) || e.type.toLowerCase().includes(q) || e.district.toLowerCase().includes(q));
        return [...new Set(matches.map(e => e.name))].slice(0, 8);
      })
    );
  }

  getEquipmentCountByCategory(): Observable<Record<string, number>> {
    return this.getEquipment().pipe(
      map(eqs => {
        const counts: Record<string, number> = {};
        eqs.forEach(e => {
          counts[e.type] = (counts[e.type] || 0) + 1;
        });
        return counts;
      })
    );
  }

  submitContactForm(data: any): Observable<any> {
    new MockDataService().saveContactMessage(data);
    return of({ success: true, message: 'Message sent successfully' }).pipe(
      delay(800)
    );
  }

  getContactMessages(): Observable<any[]> {
    return of(new MockDataService().getContactMessages()).pipe(delay(400));
  }

  // Bookings
  createBooking(request: BookingRequest): Observable<Booking | null> {
    return this.http.post<Booking>(`${this.apiUrl}/bookings`, request).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Booking | null>(null))
    );
  }

  getBookingsByFarmer(farmerId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/bookings/farmer/${farmerId}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Booking[]>([]))
    );
  }

  getBookingsByEquipment(equipmentId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/bookings/equipment/${equipmentId}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Booking[]>([]))
    );
  }

  getBookingsByOwner(ownerId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/bookings/owner/${ownerId}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Booking[]>([]))
    );
  }

  cancelBooking(id: number): Observable<Booking | null> {
    return this.http.put<Booking>(`${this.apiUrl}/bookings/${id}/cancel`, {}).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Booking | null>(null))
    );
  }

  updateBookingStatus(id: number, status: string): Observable<Booking | null> {
    return this.http.put<Booking>(`${this.apiUrl}/bookings/${id}/status?status=${status}`, {}).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Booking | null>(null))
    );
  }

  completeBooking(id: number): Observable<Booking | null> {
    return this.http.put<Booking>(`${this.apiUrl}/bookings/${id}/complete`, {}).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Booking | null>(null))
    );
  }

  getBookingById(id: number): Observable<Booking | null> {
    return this.http.get<Booking>(`${this.apiUrl}/bookings/${id}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Booking | null>(null))
    );
  }

  checkAvailability(equipmentId: number, startTime: string, endTime: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/bookings/availability`, {
      params: { equipmentId: equipmentId.toString(), startTime, endTime }
    }).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<boolean>(false))
    );
  }

  getBookingCost(equipmentId: number, startTime: string, endTime: string): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/bookings/cost`, {
      params: { equipmentId: equipmentId.toString(), startTime, endTime }
    }).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<number>(0))
    );
  }

  // Users
  registerUser(request: UserRegisterRequest): Observable<User | null> {
    return this.http.post<User>(`${this.apiUrl}/users/register`, request).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<User | null>(null))
    );
  }

  loginUser(request: UserLoginRequest): Observable<User | null> {
    return this.http.post<User>(`${this.apiUrl}/users/login`, request).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<User | null>(null))
    );
  }

  getUserById(id: number): Observable<User | null> {
    return this.http.get<User>(`${this.apiUrl}/users/${id}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<User | null>(null))
    );
  }

  updateUser(id: number, user: Partial<User>): Observable<User | null> {
    return this.http.put<User>(`${this.apiUrl}/users/${id}`, user).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<User | null>(null))
    );
  }

  // Payments
  createPayment(request: PaymentRequest): Observable<Payment | null> {
    return this.http.post<Payment>(`${this.apiUrl}/payments`, request).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Payment | null>(null))
    );
  }

  getPaymentsByFarmer(farmerId: number): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}/payments/farmer/${farmerId}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Payment[]>([]))
    );
  }

  getPaymentsByOwner(ownerId: number): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}/payments/owner/${ownerId}`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Payment[]>([]))
    );
  }

  // Admin
  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<User[]>([]))
    );
  }

  getUserCount(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/users/count`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<number>(0))
    );
  }

  getEquipmentCount(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/equipment/count`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<number>(0))
    );
  }

  getAllBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/bookings`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Booking[]>([]))
    );
  }

  getAdminStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/bookings/stats`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<any>(null))
    );
  }

  getAllPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}/payments/admin/all`).pipe(
      tap(() => this.serverOffline.set(false)),
      catchError(this.handleError<Payment[]>([]))
    );
  }
}
