export type UserRole = 'admin' | 'cashier' | 'manager';

export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  role: UserRole;
  email: string;
  phone: string;
  active: boolean;
  createdAt: string;
}

export interface Tenant {
  id: string;
  name: string;
  description: string;
  commissionRate: number; // percentage of revenue
  active: boolean;
  createdAt: string;
  color: string;
}

export interface Category {
  id: string;
  name: string;
  tenantId: string;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  tenantId: string;
  description: string;
  available: boolean;
  image?: string;
}

export interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
  notes: string;
}

export type OrderStatus = 'open' | 'paid' | 'voided';
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'room_charge';

export interface Order {
  id: string;
  orderNumber: string;
  tableNumber: string;
  customerName: string;
  roomNumber?: string;
  items: OrderItem[];
  subtotal: number;
  serviceCharge: number;
  tax: number;
  total: number;
  status: OrderStatus;
  paymentMethod?: PaymentMethod;
  cashierId: string;
  cashierName: string;
  tenantId?: string;
  createdAt: string;
  paidAt?: string;
  voidedAt?: string;
  voidReason?: string;
  voidedBy?: string;
  notes?: string;
}

export interface Report {
  id: string;
  month: number;
  year: number;
  orders: Order[];
  totalRevenue: number;
  totalServiceCharge: number;
  totalTax: number;
  tenantBreakdown: TenantBreakdown[];
  generatedAt: string;
  generatedBy: string;
  isVoided: boolean;
  voidReason?: string;
  voidedAt?: string;
  voidedBy?: string;
}

export interface TenantBreakdown {
  tenantId: string;
  tenantName: string;
  revenue: number;
  serviceCharge: number;
  tax: number;
  commission: number;
  netRevenue: number;
  orderCount: number;
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  tenants: Tenant[];
  menuItems: MenuItem[];
  categories: Category[];
  orders: Order[];
  reports: Report[];
  currentView: string;
  activeOrderItems: OrderItem[];
  selectedTenantId: string | null;
}
