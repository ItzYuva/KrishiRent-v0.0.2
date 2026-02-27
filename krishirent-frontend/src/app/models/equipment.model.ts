export interface Equipment {
  id: number;
  name: string;
  type: string;
  description: string;
  hourlyRate: number;
  dailyRate?: number;
  location: string;
  district: string;
  imageUrl: string;
  ownerId: number;
  ownerName: string | null;
  status: string;
  maintenanceEndDate?: string;
  createdAt: string;
  subCategory?: string;
}

export interface Booking {
  id: number;
  equipmentId: number;
  equipmentName: string;
  farmerId: number;
  farmerName: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  baseCost: number;
  platformFee: number;
  totalCost: number;
  status: string;
  createdAt: string;
}

export interface BookingRequest {
  equipmentId: number;
  farmerId: number;
  startDateTime: string;
  endDateTime: string;
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  district: string;
  createdAt: string;
}

export interface UserRegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  district: string;
}

export interface UserLoginRequest {
  email: string;
  password: string;
}

export interface Payment {
  id: number;
  bookingId: number;
  farmerId: number;
  equipmentId?: number;
  ownerId: number;
  amount: number;
  platformFee: number;
  ownerAmount: number;
  paymentMethod: string;
  status: string;
  transactionId?: string;
  createdAt: string;
}

export interface PaymentRequest {
  bookingId: number;
  farmerId: number;
  amount: number;
  platformFee: number;
  paymentMethod: string;
}

export type UserRole = 'FARMER' | 'OWNER' | 'ADMIN';

export const EQUIPMENT_TYPES = [
  { value: 'TRACTOR', label: 'Tractor', icon: '🚜' },
  { value: 'HARVESTER', label: 'Harvester', icon: '🌾' },
  { value: 'IRRIGATION', label: 'Irrigation', icon: '💧' },
  { value: 'PUMP', label: 'Pump', icon: '⛽' },
  { value: 'SPRAYER', label: 'Sprayer', icon: '🔫' },
  { value: 'SEEDER', label: 'Seeder', icon: '🌱' },
  { value: 'PLOUGH', label: 'Plough', icon: '⚙️' },
  { value: 'THRESHER', label: 'Thresher', icon: '🏭' }
];

export const SUB_CATEGORIES: Record<string, string[]> = {
  TRACTOR: ['Mini Tractor', 'Utility Tractor', 'Heavy Duty Tractor'],
  HARVESTER: ['Combine Harvester', 'Reaper', 'Forage Harvester'],
  PUMP: ['Electric Pump', 'Diesel Pump', 'Solar Pump', 'Submersible Pump'],
  PLOUGH: ['Disc Plough', 'Reversible Plough', 'Mould Board Plough'],
  SEEDER: ['Seed Drill', 'Planter', 'Broadcaster'],
  SPRAYER: ['Knapsack Sprayer', 'Power Sprayer', 'Boom Sprayer'],
  THRESHER: ['Multi-crop Thresher', 'Axial Flow Thresher', 'Spike Tooth Thresher'],
  IRRIGATION: ['Drip Irrigation', 'Sprinkler System', 'Raingun']
};

export const CATEGORY_IMAGES: { [key: string]: string } = {
  TRACTOR: 'assets/images/tractor.jpg',
  HARVESTER: 'assets/images/harvester.jpg',
  IRRIGATION: 'assets/images/pump.jpg',
  PUMP: 'assets/images/pump.jpg',
  SPRAYER: 'assets/images/sprayer.jpg',
  SEEDER: 'assets/images/seeder.jpg',
  PLOUGH: 'assets/images/plough.jpg',
  THRESHER: 'assets/images/plough.jpg',
  DEFAULT: 'assets/images/plough.jpg'
};

export const STATUS_COLORS: { [key: string]: { text: string; bg: string } } = {
  AVAILABLE: { text: '#22c55e', bg: 'rgba(34,197,94,0.15)' },
  RENTED: { text: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  MAINTENANCE: { text: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
  PENDING: { text: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  CONFIRMED: { text: '#3b82f6', bg: 'rgba(59,130,246,0.15)' },
  ACTIVE: { text: '#22c55e', bg: 'rgba(34,197,94,0.15)' },
  COMPLETED: { text: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
  CANCELLED: { text: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
  PAID: { text: '#22c55e', bg: 'rgba(34,197,94,0.15)' },
  FAILED: { text: '#ef4444', bg: 'rgba(239,68,68,0.15)' }
};

export const DISTRICTS = [
  'Mumbai', 'Pune', 'Nashik', 'Nagpur', 'Aurangabad',
  'Solapur', 'Kolhapur', 'Sangli', 'Satara', 'Ratnagiri',
  'Ahmednagar', 'Jalgaon', 'Dhule', 'Nanded', 'Latur',
  'Osmanabad', 'Beed', 'Parbhani', 'Hingoli', 'Washim'
];

export const DISTRICT_CITIES: Record<string, string[]> = {
  'Mumbai': ['Andheri', 'Borivali', 'Dadar', 'Goregaon', 'Malad', 'Thane', 'Navi Mumbai', 'Panvel', 'Kalyan', 'Dombivli', 'Vashi', 'Airoli'],
  'Pune': ['Pune City', 'Pimpri-Chinchwad', 'Hinjewadi', 'Kothrud', 'Hadapsar', 'Wagholi', 'Chakan', 'Talegaon', 'Lonavala', 'Baramati', 'Indapur', 'Shirur'],
  'Nashik': ['Nashik City', 'Panchavati', 'Malegaon', 'Sinnar', 'Igatpuri', 'Trimbakeshwar', 'Ozar', 'Dindori', 'Niphad', 'Yeola', 'Manmad'],
  'Nagpur': ['Nagpur City', 'Hingna', 'Kamptee', 'Umred', 'Saoner', 'Katol', 'Narkhed', 'Ramtek', 'Parseoni', 'Bhiwapur'],
  'Aurangabad': ['Aurangabad City', 'Kannad', 'Paithan', 'Vaijapur', 'Gangapur', 'Phulambri', 'Sillod', 'Khuldabad'],
  'Solapur': ['Solapur City', 'Pandharpur', 'Akkalkot', 'Barshi', 'Mangalvedhe', 'Mohol', 'Madha', 'Karmala'],
  'Kolhapur': ['Kolhapur City', 'Ichalkaranji', 'Jaysingpur', 'Kagal', 'Hatkanangle', 'Radhanagari', 'Panhala', 'Shahuwadi', 'Gadhinglaj'],
  'Sangli': ['Sangli City', 'Miraj', 'Islampur', 'Tasgaon', 'Vita', 'Khanapur', 'Walwa', 'Jat', 'Atpadi'],
  'Satara': ['Satara City', 'Karad', 'Wai', 'Mahabaleshwar', 'Phaltan', 'Koregaon', 'Javali', 'Man', 'Khatav'],
  'Ratnagiri': ['Ratnagiri City', 'Chiplun', 'Dapoli', 'Guhagar', 'Khed', 'Lanja', 'Sangameshwar', 'Rajapur'],
  'Ahmednagar': ['Ahmednagar City', 'Kopargaon', 'Rahuri', 'Shrirampur', 'Sangamner', 'Nevasa', 'Shrigonda', 'Parner', 'Pathardi'],
  'Jalgaon': ['Jalgaon City', 'Bhusawal', 'Pachora', 'Chalisgaon', 'Amalner', 'Erandol', 'Chopda', 'Raver', 'Yawal'],
  'Dhule': ['Dhule City', 'Shirpur', 'Shindkheda', 'Sakri'],
  'Nanded': ['Nanded City', 'Mukhed', 'Deglur', 'Biloli', 'Hadgaon', 'Kinwat', 'Bhokar', 'Loha'],
  'Latur': ['Latur City', 'Udgir', 'Ausa', 'Nilanga', 'Ahmedpur', 'Chakur', 'Renapur', 'Shirur Anantpal'],
  'Osmanabad': ['Osmanabad City', 'Tuljapur', 'Omerga', 'Paranda', 'Bhum', 'Kalamb', 'Washi'],
  'Beed': ['Beed City', 'Ambajogai', 'Georai', 'Ashti', 'Patoda', 'Kaij', 'Manjlegaon', 'Parli'],
  'Parbhani': ['Parbhani City', 'Pathri', 'Manwath', 'Selu', 'Jintur', 'Gangakhed', 'Purna', 'Sonpeth'],
  'Hingoli': ['Hingoli City', 'Basmath', 'Kalamnuri', 'Aundha Nagnath', 'Sengaon'],
  'Washim': ['Washim City', 'Risod', 'Mangrulpir', 'Malegaon', 'Manora', 'Karanja'],
};

export type OwnerPlanId = 'FREE' | 'STANDARD' | 'PRO';

export interface OwnerPlan {
  id: OwnerPlanId;
  name: string;
  price: number;
  maxListings: number;
  priorityListing: boolean;
  verifiedBadge: boolean;
  analyticsAccess: boolean;
  supportLevel: 'community' | 'email' | 'priority';
  description: string;
}

export interface OwnerSubscription {
  ownerId: number;
  planId: OwnerPlanId;
  startDate: string;
  renewalDate: string;
  status: 'ACTIVE' | 'EXPIRED';
}

export const OWNER_PLANS: OwnerPlan[] = [
  {
    id: 'FREE',
    name: 'Free',
    price: 0,
    maxListings: 2,
    priorityListing: false,
    verifiedBadge: false,
    analyticsAccess: true,
    supportLevel: 'community',
    description: 'Get started with up to 2 equipment listings.'
  },
  {
    id: 'STANDARD',
    name: 'Standard',
    price: 499,
    maxListings: 10,
    priorityListing: true,
    verifiedBadge: false,
    analyticsAccess: true,
    supportLevel: 'email',
    description: 'Grow your fleet with up to 10 listings and priority placement.'
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: 1499,
    maxListings: -1,
    priorityListing: true,
    verifiedBadge: true,
    analyticsAccess: true,
    supportLevel: 'priority',
    description: 'Unlimited listings, verified badge & priority support.'
  }
];
