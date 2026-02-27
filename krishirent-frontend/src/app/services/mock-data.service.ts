import { Injectable } from '@angular/core';
import { Equipment, Booking, User, Payment } from '../models/equipment.model';

@Injectable({ providedIn: 'root' })
export class MockDataService {
  private equipment: Equipment[] = [
    { id: 5001, name: 'John Deere 5310 Tractor', type: 'TRACTOR', subCategory: 'Utility Tractor', description: 'Powerful 55 HP tractor suitable for all farming operations. Perfect for ploughing, seeding and transport.', hourlyRate: 600, location: 'Nashik Road', district: 'Nashik', imageUrl: 'assets/images/tractor.jpg', ownerId: 4, ownerName: 'AgriFleet Solutions', status: 'AVAILABLE', createdAt: '2026-01-15T10:00:00' },
    { id: 5002, name: 'Mahindra 575 DI Tractor', type: 'TRACTOR', subCategory: 'Utility Tractor', description: '45 HP workhorse tractor from Mahindra. Excellent fuel efficiency and robust build for hardworking farmers.', hourlyRate: 500, location: 'Hadapsar', district: 'Pune', imageUrl: 'assets/images/tractor22.jpg', ownerId: 4, ownerName: 'AgriFleet Solutions', status: 'AVAILABLE', createdAt: '2026-01-16T10:00:00' },
    { id: 5003, name: 'Kubota DC-70 Harvester', type: 'HARVESTER', subCategory: 'Combine Harvester', description: 'Compact 70 HP harvester. Excellent for rice, wheat harvesting in medium to large fields.', hourlyRate: 1200, location: 'Kolhapur City', district: 'Kolhapur', imageUrl: 'assets/images/harvester.jpg', ownerId: 5, ownerName: 'Farm Tools Hub', status: 'AVAILABLE', createdAt: '2026-01-17T10:00:00' },
    { id: 5004, name: 'Massey Ferguson 9500 Harvester', type: 'HARVESTER', subCategory: 'Combine Harvester', description: 'High-capacity combine harvester with 60 HP engine. Multi-crop capability.', hourlyRate: 1000, location: 'Nashik Road', district: 'Nashik', imageUrl: 'assets/images/harvester3.jpg', ownerId: 4, ownerName: 'AgriFleet Solutions', status: 'AVAILABLE', createdAt: '2026-01-18T10:00:00' },
    { id: 5005, name: 'Kirloskar 5HP Electric Pump', type: 'PUMP', subCategory: 'Electric Pump', description: 'High efficiency 5HP electric pump. Ideal for irrigation from wells and open water sources.', hourlyRate: 150, location: 'Shirdi', district: 'Ahmednagar', imageUrl: 'assets/images/pump.jpg', ownerId: 5, ownerName: 'Farm Tools Hub', status: 'AVAILABLE', createdAt: '2026-01-19T10:00:00' },
    { id: 5006, name: 'Mahindra 3-Bottom Plough', type: 'PLOUGH', subCategory: 'Reversible Plough', description: 'Heavy-duty reversible plough for deep primary tillage. Fits tractors 35HP and above.', hourlyRate: 300, location: 'Hadapsar', district: 'Pune', imageUrl: 'assets/images/plough.jpg', ownerId: 4, ownerName: 'AgriFleet Solutions', status: 'AVAILABLE', createdAt: '2026-01-20T10:00:00' },
    { id: 5007, name: 'Aspee HTP Sprayer', type: 'SPRAYER', subCategory: 'Power Sprayer', description: 'High throughput power sprayer with 500L tank. Covers 2-3 acres per hour for pesticide application.', hourlyRate: 200, location: 'Nashik Road', district: 'Nashik', imageUrl: 'assets/images/sprayer.jpg', ownerId: 5, ownerName: 'Farm Tools Hub', status: 'AVAILABLE', createdAt: '2026-01-21T10:00:00' },
    { id: 5008, name: 'Dasmesh 9-Row Seed Drill', type: 'SEEDER', subCategory: 'Seed Drill', description: 'Precision 9-row seed drill for wheat, soybean, and gram. Ensures uniform germination.', hourlyRate: 400, location: 'Kolhapur City', district: 'Kolhapur', imageUrl: 'assets/images/seeder.jpg', ownerId: 4, ownerName: 'AgriFleet Solutions', status: 'AVAILABLE', createdAt: '2026-01-22T10:00:00' },
    { id: 5009, name: 'Rajkumar Thresher 5T/hr', type: 'THRESHER', subCategory: 'Multi-crop Thresher', description: 'Manual feed thresher with 5 ton/hr capacity. Suitable for wheat, sorghum and rice.', hourlyRate: 350, location: 'Shirdi', district: 'Ahmednagar', imageUrl: 'assets/images/harvester3.jpg', ownerId: 5, ownerName: 'Farm Tools Hub', status: 'AVAILABLE', createdAt: '2026-01-23T10:00:00' },
    { id: 5010, name: 'Jain Drip Irrigation Kit', type: 'IRRIGATION', subCategory: 'Drip Irrigation', description: 'Complete drip irrigation kit for 1 acre. Includes main line, laterals, and drippers. Reduces water usage by 40%.', hourlyRate: 100, location: 'Hadapsar', district: 'Pune', imageUrl: 'assets/images/pump.jpg', ownerId: 4, ownerName: 'AgriFleet Solutions', status: 'AVAILABLE', createdAt: '2026-01-24T10:00:00' },
    { id: 5011, name: 'Sonalika DI-47 Tractor', type: 'TRACTOR', subCategory: 'Heavy Duty Tractor', description: '47 HP Sonalika tractor with 8-speed gearbox. Excellent for hilly terrain and heavy loads.', hourlyRate: 550, location: 'Nashik Road', district: 'Nashik', imageUrl: 'assets/images/tractor.jpg', ownerId: 5, ownerName: 'Farm Tools Hub', status: 'AVAILABLE', createdAt: '2026-01-25T10:00:00' },
    { id: 5012, name: 'Swaraj 744 FE Tractor', type: 'TRACTOR', subCategory: 'Utility Tractor', description: '44 HP Swaraj tractor with power steering. Fuel-efficient and suitable for diverse operations.', hourlyRate: 480, location: 'Kolhapur City', district: 'Kolhapur', imageUrl: 'assets/images/tractor22.jpg', ownerId: 4, ownerName: 'AgriFleet Solutions', status: 'AVAILABLE', createdAt: '2026-01-26T10:00:00' },
  ];

  constructor() {
    try {
      const stored = localStorage.getItem('kr_mock_equipment');
      if (stored) {
        const customEq = JSON.parse(stored);
        if (customEq && Array.isArray(customEq)) {
          this.equipment = [...this.equipment, ...customEq];
        }
      }
      const storedUpdates = localStorage.getItem('kr_mock_equipment_updates');
      if (storedUpdates) {
        const updates = JSON.parse(storedUpdates);
        this.equipment = this.equipment.map(e => updates[e.id] ? updates[e.id] : e);
      }
    } catch (e) { }
  }

  private bookings: Booking[] = [
    { id: 1001, equipmentId: 5001, equipmentName: 'John Deere 5310 Tractor', farmerId: 2, farmerName: 'Rajesh Patil', startTime: '2026-02-20T08:00:00', endTime: '2026-02-20T14:00:00', totalHours: 6, baseCost: 3600, platformFee: 180, totalCost: 3780, status: 'CONFIRMED', createdAt: '2026-02-18T10:00:00' },
    { id: 1002, equipmentId: 5003, equipmentName: 'Kubota DC-70 Harvester', farmerId: 2, farmerName: 'Rajesh Patil', startTime: '2026-02-19T06:00:00', endTime: '2026-02-19T14:00:00', totalHours: 8, baseCost: 9600, platformFee: 480, totalCost: 10080, status: 'COMPLETED', createdAt: '2026-02-17T10:00:00' },
    { id: 1003, equipmentId: 5005, equipmentName: 'Kirloskar 5HP Electric Pump', farmerId: 3, farmerName: 'Suresh Jadhav', startTime: '2026-02-22T09:00:00', endTime: '2026-02-22T13:00:00', totalHours: 4, baseCost: 600, platformFee: 30, totalCost: 630, status: 'CONFIRMED', createdAt: '2026-02-20T10:00:00' },
    { id: 1004, equipmentId: 5002, equipmentName: 'Mahindra 575 DI Tractor', farmerId: 3, farmerName: 'Suresh Jadhav', startTime: '2026-02-15T07:00:00', endTime: '2026-02-15T15:00:00', totalHours: 8, baseCost: 4000, platformFee: 200, totalCost: 4200, status: 'CANCELLED', createdAt: '2026-02-12T10:00:00' },
    { id: 1005, equipmentId: 5007, equipmentName: 'Aspee HTP Sprayer', farmerId: 2, farmerName: 'Rajesh Patil', startTime: '2026-02-24T08:00:00', endTime: '2026-02-24T12:00:00', totalHours: 4, baseCost: 800, platformFee: 40, totalCost: 840, status: 'PENDING', createdAt: '2026-02-22T10:00:00' },
  ];

  private users: User[] = [
    { id: 1, fullName: 'Admin User', email: 'admin@krishirent.com', phone: '9876543200', role: 'ADMIN', district: 'Mumbai', createdAt: '2026-01-01T10:00:00' },
    { id: 2, fullName: 'Rajesh Patil', email: 'rajesh@demo.com', phone: '9876543210', role: 'FARMER', district: 'Nashik', createdAt: '2026-01-10T10:00:00' },
    { id: 3, fullName: 'Suresh Jadhav', email: 'suresh@demo.com', phone: '9876543213', role: 'FARMER', district: 'Ahmednagar', createdAt: '2026-01-12T10:00:00' },
    { id: 4, fullName: 'AgriFleet Solutions', email: 'fleet@demo.com', phone: '9876543211', role: 'OWNER', district: 'Pune', createdAt: '2026-01-08T10:00:00' },
    { id: 5, fullName: 'Farm Tools Hub', email: 'tools@demo.com', phone: '9876543212', role: 'OWNER', district: 'Kolhapur', createdAt: '2026-01-09T10:00:00' },
    { id: 6, fullName: 'Shubham', email: 'shubham@demo.com', phone: '9876543215', role: 'OWNER', district: 'Mumbai', createdAt: '2026-02-01T10:00:00' },
  ];

  private payments: Payment[] = [
    { id: 1001, bookingId: 1002, farmerId: 2, ownerId: 5, amount: 10272, platformFee: 672, ownerAmount: 9600, paymentMethod: 'UPI', status: 'PAID', createdAt: '2026-02-19T15:30:00' },
    { id: 1002, bookingId: 1001, farmerId: 2, ownerId: 4, amount: 3852, platformFee: 252, ownerAmount: 3600, paymentMethod: 'CARD', status: 'PAID', createdAt: '2026-02-18T11:00:00' },
    { id: 1003, bookingId: 1003, farmerId: 3, ownerId: 5, amount: 642, platformFee: 42, ownerAmount: 600, paymentMethod: 'UPI', status: 'PENDING', createdAt: '2026-02-20T10:30:00' },
  ];

  private contactMessages: any[] = [
    { id: 1, name: 'Anil Desai', email: 'anil@example.com', phone: '9876543222', message: 'I want to rent a tractor for my 5 acre farm. Could you help me pick the right one?', createdAt: '2026-02-23T10:15:00', isRead: false }
  ];

  getEquipment(): Equipment[] { return [...this.equipment]; }
  getBookings(): Booking[] {
    let all = [...this.bookings];
    try {
      const stored = localStorage.getItem('kr_mock_bookings');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) all = [...all, ...parsed];
      }
      const storedUpdates = localStorage.getItem('kr_mock_bookings_updates');
      if (storedUpdates) {
        const parsedUpdates = JSON.parse(storedUpdates);
        all = all.map(b => parsedUpdates[b.id] ? { ...b, ...parsedUpdates[b.id] } : b);
      }
    } catch (e) { }
    return all;
  }
  getUsers(): User[] { return [...this.users]; }
  getPayments(): Payment[] {
    let all = [...this.payments];
    try {
      const stored = localStorage.getItem('kr_mock_payments');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) all = [...all, ...parsed];
      }
    } catch (e) { }
    return all;
  }

  getContactMessages(): any[] {
    try {
      const stored = localStorage.getItem('kr_mock_messages');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return [...this.contactMessages, ...parsed];
      }
    } catch (e) { }
    return [...this.contactMessages];
  }

  saveContactMessage(msg: any): void {
    const newMsg = { ...msg, id: Date.now(), createdAt: new Date().toISOString(), isRead: false };
    try {
      const stored = localStorage.getItem('kr_mock_messages');
      const messages = stored ? JSON.parse(stored) : [];
      messages.push(newMsg);
      localStorage.setItem('kr_mock_messages', JSON.stringify(messages));
    } catch (e) { }
  }

  createEquipment(eq: Partial<Equipment>): Equipment {
    const newEq: Equipment = {
      ...eq,
      id: this.equipment.length + 1000, // High ID string space for custom arrays
      createdAt: new Date().toISOString(),
      status: eq.status || 'AVAILABLE'
    } as Equipment;
    this.equipment.push(newEq);

    // Persist to local storage to survive browser reloads
    try {
      const stored = localStorage.getItem('kr_mock_equipment');
      const customEq = stored ? JSON.parse(stored) : [];
      customEq.push(newEq);
      localStorage.setItem('kr_mock_equipment', JSON.stringify(customEq));
    } catch (e) { }

    return newEq;
  }

  updateEquipment(id: number, eqUpdate: Partial<Equipment>): Equipment | null {
    const idx = this.equipment.findIndex(e => e.id === id);
    if (idx === -1) return null;

    this.equipment[idx] = { ...this.equipment[idx], ...eqUpdate };

    // Persist to local storage to survive browser reloads
    try {
      const stored = localStorage.getItem('kr_mock_equipment_updates');
      const updates = stored ? JSON.parse(stored) : {};
      updates[id] = this.equipment[idx];
      localStorage.setItem('kr_mock_equipment_updates', JSON.stringify(updates));
    } catch (e) { }

    return this.equipment[idx];
  }

  deleteEquipment(id: number): boolean {
    const idx = this.equipment.findIndex(e => e.id === id);
    if (idx === -1) return false;

    this.equipment.splice(idx, 1);

    try {
      const stored = localStorage.getItem('kr_mock_equipment');
      if (stored) {
        let customEq = JSON.parse(stored);
        customEq = customEq.filter((e: any) => e.id !== id);
        localStorage.setItem('kr_mock_equipment', JSON.stringify(customEq));
      }
    } catch (e) { }

    return true;
  }

  createBooking(request: Partial<Booking>): Booking {
    const newBooking: Booking = {
      ...request,
      id: this.bookings.length + 1000 + Math.floor(Math.random() * 1000), // Random ID
      createdAt: new Date().toISOString(),
      status: request.status || 'PENDING',
      totalCost: request.totalCost || 0,
      baseCost: request.baseCost || 0,
      platformFee: request.platformFee || 0,
      totalHours: request.totalHours || 0
    } as Booking;

    try {
      const stored = localStorage.getItem('kr_mock_bookings');
      const customBk = stored ? JSON.parse(stored) : [];
      customBk.push(newBooking);
      localStorage.setItem('kr_mock_bookings', JSON.stringify(customBk));
    } catch (e) { }

    return newBooking;
  }

  updateBookingStatus(id: number, status: string): boolean {
    try {
      const storedUpdates = localStorage.getItem('kr_mock_bookings_updates');
      const updates = storedUpdates ? JSON.parse(storedUpdates) : {};
      updates[id] = { status };
      localStorage.setItem('kr_mock_bookings_updates', JSON.stringify(updates));
      return true;
    } catch (e) { return false; }
  }

  addPayment(payment: Partial<Payment>): Payment {
    const newPayment: Payment = {
      ...payment,
      id: Date.now() + Math.floor(Math.random() * 1000),
      createdAt: new Date().toISOString(),
      status: payment.status || 'SUCCESS'
    } as Payment;

    try {
      const stored = localStorage.getItem('kr_mock_payments');
      const payments = stored ? JSON.parse(stored) : [];
      payments.push(newPayment);
      localStorage.setItem('kr_mock_payments', JSON.stringify(payments));
    } catch (e) { }

    return newPayment;
  }

  getUserByEmailAndPassword(email: string, password: string): User | null {
    const creds: Record<string, { password: string; userId: number }> = {
      'admin@krishirent.com': { password: 'admin123', userId: 1 },
      'rajesh@demo.com': { password: 'farmer123', userId: 2 },
      'suresh@demo.com': { password: 'farmer123', userId: 3 },
      'fleet@demo.com': { password: 'owner123', userId: 4 },
      'tools@demo.com': { password: 'owner123', userId: 5 },
      'shubham@demo.com': { password: 'owner123', userId: 6 },
    };
    const cred = creds[email.toLowerCase()];
    if (cred && cred.password === password) {
      return this.getUsers().find(u => u.id === cred.userId) || null;
    }
    return null;
  }

  getStats() {
    return {
      totalUsers: this.users.length,
      totalEquipment: this.equipment.length,
      totalBookings: this.bookings.length,
      totalRevenue: this.payments.filter(p => p.status === 'PAID').reduce((sum, p) => sum + p.amount, 0),
      activeBookings: this.bookings.filter(b => b.status === 'PENDING' || b.status === 'CONFIRMED').length,
      completedBookings: this.bookings.filter(b => b.status === 'COMPLETED').length,
      pendingBookings: this.bookings.filter(b => b.status === 'PENDING').length,
      cancelledBookings: this.bookings.filter(b => b.status === 'CANCELLED').length,
      platformRevenue: this.payments.filter(p => p.status === 'PAID').reduce((sum, p) => sum + p.platformFee, 0)
    };
  }
}
