export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  phone?: string;
  role: 'admin' | 'landlord' | 'tenant' | 'manager';
  createdAt: string;
}

export interface Building {
  id: string;
  name: string;
  address: string;
  city: string;
  district: string;
  doorPassword?: string;
  wifiPassword?: string;
  createdAt: string;
  units?: Unit[];
}

export interface Unit {
  id: string;
  buildingId: string;
  landlordId: string;
  apartmentNumber: string;
  floor?: number;
  roomCount?: number;
  monthlyRent: number;
  aidatAmount?: number;
  aidatPayer?: 'tenant' | 'landlord';
  isOccupied: boolean;
  building?: Building;
  landlord?: Landlord;
  tenants?: Tenant[];
}

export interface BuildingManager {
  id: string;
  userId: string;
  buildingId: string;
  user?: User;
}

export interface Landlord {
  id: string;
  userId: string;
  user?: User;
}

export interface Tenant {
  id: string;
  userId: string;
  unitId: string;
  monthlyRent: number;
  contractStartDate: string;
  contractEndDate?: string;
  isActive: boolean;
  user?: User;
  unit?: Unit;
}

export interface Payment {
  id: string;
  tenantId: string;
  unitId: string;
  type: 'rent' | 'expense';
  amount: number;
  dueDate: string;
  paymentDate?: string;
  status: 'pending' | 'awaitingApproval' | 'paid' | 'overdue' | 'rejected';
  dekontUrl?: string;
  rejectionReason?: string;
  notes?: string;
  tenant?: Tenant;
  unit?: Unit;
  createdAt: string;
}

export interface Issue {
  id: string;
  tenantId: string;
  unitId: string;
  category: 'plumbing' | 'electrical' | 'paint' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'inProgress' | 'resolved';
  title: string;
  description: string;
  reportedDate: string;
  resolvedDate?: string;
  resolvedNotes?: string;
  tenant?: Tenant;
  unit?: Unit;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  target: 'tenants' | 'landlords' | 'all';
  buildingId?: string;
  expiryDate?: string;
  createdAt: string;
  building?: Building;
}

export interface Stats {
  users: { total: number; tenants: number; landlords: number };
  buildings: { total: number };
  units: { total: number; occupied: number; vacant: number };
  payments: { total: number; paid: number; pending: number; awaitingApproval: number; overdue: number };
  issues: { total: number; pending: number; inProgress: number; resolved: number };
  announcements: { total: number };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}
