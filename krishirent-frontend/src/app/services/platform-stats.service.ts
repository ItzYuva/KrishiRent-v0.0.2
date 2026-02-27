import { Injectable, signal, inject } from '@angular/core';
import { ApiService } from './api.service';
import { MockDataService } from './mock-data.service';

@Injectable({ providedIn: 'root' })
export class PlatformStatsService {
    private api = inject(ApiService);
    private mock = inject(MockDataService);

    farmers = signal(0);
    owners = signal(0);
    rentals = signal(0);
    avgMonthlyEarning = signal(0);
    equipment = signal(0);

    private initialized = false;

    refresh() {
        if (this.initialized) return;
        this.initialized = true;

        this.api.getAllUsers().subscribe(users => {
            const dbUsers = users?.length ? users : this.mock.getUsers();
            this.farmers.set(dbUsers.filter(u => u.role === 'FARMER').length);
            this.owners.set(dbUsers.filter(u => u.role === 'OWNER').length);
        });

        this.api.getAllBookings().subscribe(bookings => {
            const dbBookings = bookings?.length ? bookings : this.mock.getBookings();
            this.rentals.set(dbBookings.length);

            // Calculate dynamic average earnings per owner
            const validBookings = dbBookings.filter(b => b.status === 'COMPLETED' || b.status === 'CONFIRMED');
            const totalRevenue = validBookings.reduce((sum, b) => sum + (b.totalCost || 0), 0);

            // To prevent divide by 0
            const activeOwners = this.owners() > 0 ? this.owners() : 1;
            const avg = totalRevenue / activeOwners;
            this.avgMonthlyEarning.set(Math.floor(avg));
        });

        this.api.getEquipment().subscribe(equipmentList => {
            const dbEquip = equipmentList?.length ? equipmentList : this.mock.getEquipment();
            this.equipment.set(dbEquip.length);
        });
    }

    incrementFarmer() { this.farmers.update(v => v + 1); }
    incrementOwner() { this.owners.update(v => v + 1); }
    incrementRental() { this.rentals.update(v => v + 1); }
    incrementEquipment() { this.equipment.update(v => v + 1); }
}
