import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { User, Tenant, MenuItem, Category, Order, Report, AppState, PaymentMethod } from '../types';

const SERVICE_CHARGE_RATE = 0.10;
const TAX_RATE = 0.11;

interface Store extends AppState {
  // Auth
  login: (username: string, password: string) => boolean;
  logout: () => void;

  // Users
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Tenants
  addTenant: (tenant: Omit<Tenant, 'id' | 'createdAt'>) => void;
  updateTenant: (id: string, tenant: Partial<Tenant>) => void;
  deleteTenant: (id: string) => void;

  // Menu
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;

  // Categories
  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;

  // Cashier
  addOrderItem: (item: MenuItem) => void;
  removeOrderItem: (itemId: string) => void;
  updateOrderItemQuantity: (itemId: string, qty: number) => void;
  updateOrderItemNotes: (itemId: string, notes: string) => void;
  clearOrder: () => void;
  createOrder: (params: {
    tableNumber: string;
    customerName: string;
    roomNumber?: string;
    paymentMethod: PaymentMethod;
    notes?: string;
    tenantId?: string;
  }) => Order;
  voidOrder: (orderId: string, reason: string) => void;

  // Reports
  generateReport: (month: number, year: number) => Report;
  voidReport: (reportId: string, reason: string) => void;

  // Navigation
  setView: (view: string) => void;
  setSelectedTenant: (id: string | null) => void;
}

const defaultAdmin: User = {
  id: uuidv4(),
  name: 'Administrator',
  username: 'admin',
  password: 'admin123',
  role: 'admin',
  email: 'admin@hotel.com',
  phone: '08100000000',
  active: true,
  createdAt: new Date().toISOString(),
};

const defaultTenants: Tenant[] = [
  {
    id: uuidv4(),
    name: 'Main Restaurant',
    description: 'Hotel main restaurant',
    commissionRate: 0,
    active: true,
    createdAt: new Date().toISOString(),
    color: '#3B82F6',
  },
  {
    id: uuidv4(),
    name: 'Coffee Shop',
    description: 'Lobby coffee shop',
    commissionRate: 15,
    active: true,
    createdAt: new Date().toISOString(),
    color: '#10B981',
  },
  {
    id: uuidv4(),
    name: 'Poolside Bar',
    description: 'Pool area bar & snacks',
    commissionRate: 20,
    active: true,
    createdAt: new Date().toISOString(),
    color: '#F59E0B',
  },
];

const getDefaultCategories = (tenants: Tenant[]): Category[] => [
  { id: uuidv4(), name: 'Appetizer', tenantId: tenants[0].id },
  { id: uuidv4(), name: 'Main Course', tenantId: tenants[0].id },
  { id: uuidv4(), name: 'Dessert', tenantId: tenants[0].id },
  { id: uuidv4(), name: 'Beverages', tenantId: tenants[0].id },
  { id: uuidv4(), name: 'Coffee', tenantId: tenants[1].id },
  { id: uuidv4(), name: 'Pastry', tenantId: tenants[1].id },
  { id: uuidv4(), name: 'Cocktails', tenantId: tenants[2].id },
  { id: uuidv4(), name: 'Snacks', tenantId: tenants[2].id },
];

const getDefaultMenuItems = (tenants: Tenant[], categories: Category[]): MenuItem[] => {
  const getCatId = (name: string) => categories.find(c => c.name === name)?.id || '';
  return [
    // Main Restaurant
    { id: uuidv4(), name: 'Caesar Salad', price: 65000, category: getCatId('Appetizer'), tenantId: tenants[0].id, description: 'Fresh romaine lettuce, croutons, parmesan', available: true },
    { id: uuidv4(), name: 'Spring Rolls', price: 45000, category: getCatId('Appetizer'), tenantId: tenants[0].id, description: 'Crispy vegetable spring rolls', available: true },
    { id: uuidv4(), name: 'Grilled Salmon', price: 185000, category: getCatId('Main Course'), tenantId: tenants[0].id, description: 'Atlantic salmon with herb butter', available: true },
    { id: uuidv4(), name: 'Nasi Goreng Spesial', price: 75000, category: getCatId('Main Course'), tenantId: tenants[0].id, description: 'Indonesian fried rice with egg & chicken', available: true },
    { id: uuidv4(), name: 'Beef Tenderloin', price: 245000, category: getCatId('Main Course'), tenantId: tenants[0].id, description: 'Grilled beef with mushroom sauce', available: true },
    { id: uuidv4(), name: 'Chocolate Lava Cake', price: 55000, category: getCatId('Dessert'), tenantId: tenants[0].id, description: 'Warm chocolate with vanilla ice cream', available: true },
    { id: uuidv4(), name: 'Fresh Orange Juice', price: 35000, category: getCatId('Beverages'), tenantId: tenants[0].id, description: 'Freshly squeezed orange juice', available: true },
    { id: uuidv4(), name: 'Mineral Water', price: 15000, category: getCatId('Beverages'), tenantId: tenants[0].id, description: '600ml mineral water', available: true },
    // Coffee Shop
    { id: uuidv4(), name: 'Cappuccino', price: 45000, category: getCatId('Coffee'), tenantId: tenants[1].id, description: 'Espresso with steamed milk foam', available: true },
    { id: uuidv4(), name: 'Americano', price: 35000, category: getCatId('Coffee'), tenantId: tenants[1].id, description: 'Double espresso with hot water', available: true },
    { id: uuidv4(), name: 'Latte', price: 50000, category: getCatId('Coffee'), tenantId: tenants[1].id, description: 'Espresso with steamed milk', available: true },
    { id: uuidv4(), name: 'Croissant', price: 35000, category: getCatId('Pastry'), tenantId: tenants[1].id, description: 'Butter croissant, freshly baked', available: true },
    { id: uuidv4(), name: 'Blueberry Muffin', price: 30000, category: getCatId('Pastry'), tenantId: tenants[1].id, description: 'Freshly baked blueberry muffin', available: true },
    // Poolside Bar
    { id: uuidv4(), name: 'Mojito', price: 85000, category: getCatId('Cocktails'), tenantId: tenants[2].id, description: 'Rum, mint, lime, soda water', available: true },
    { id: uuidv4(), name: 'Pina Colada', price: 95000, category: getCatId('Cocktails'), tenantId: tenants[2].id, description: 'Rum, coconut cream, pineapple juice', available: true },
    { id: uuidv4(), name: 'French Fries', price: 45000, category: getCatId('Snacks'), tenantId: tenants[2].id, description: 'Crispy golden fries with dipping sauce', available: true },
    { id: uuidv4(), name: 'Nachos', price: 65000, category: getCatId('Snacks'), tenantId: tenants[2].id, description: 'Tortilla chips with salsa & cheese', available: true },
  ];
};

const generateOrderNumber = () => {
  const now = new Date();
  return `ORD-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
};

const initTenants = defaultTenants;
const initCategories = getDefaultCategories(initTenants);
const initMenuItems = getDefaultMenuItems(initTenants, initCategories);

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: [defaultAdmin],
      tenants: initTenants,
      menuItems: initMenuItems,
      categories: initCategories,
      orders: [],
      reports: [],
      currentView: 'dashboard',
      activeOrderItems: [],
      selectedTenantId: null,

      login: (username, password) => {
        const user = get().users.find(u => u.username === username && u.password === password && u.active);
        if (user) {
          set({ currentUser: user });
          return true;
        }
        return false;
      },

      logout: () => set({ currentUser: null, currentView: 'dashboard', activeOrderItems: [] }),

      addUser: (userData) => set(s => ({
        users: [...s.users, { ...userData, id: uuidv4(), createdAt: new Date().toISOString() }]
      })),

      updateUser: (id, userData) => set(s => ({
        users: s.users.map(u => u.id === id ? { ...u, ...userData } : u)
      })),

      deleteUser: (id) => set(s => ({
        users: s.users.filter(u => u.id !== id)
      })),

      addTenant: (tenantData) => set(s => ({
        tenants: [...s.tenants, { ...tenantData, id: uuidv4(), createdAt: new Date().toISOString() }]
      })),

      updateTenant: (id, tenantData) => set(s => ({
        tenants: s.tenants.map(t => t.id === id ? { ...t, ...tenantData } : t)
      })),

      deleteTenant: (id) => set(s => ({
        tenants: s.tenants.filter(t => t.id !== id),
        menuItems: s.menuItems.filter(m => m.tenantId !== id),
        categories: s.categories.filter(c => c.tenantId !== id),
      })),

      addMenuItem: (item) => set(s => ({
        menuItems: [...s.menuItems, { ...item, id: uuidv4() }]
      })),

      updateMenuItem: (id, item) => set(s => ({
        menuItems: s.menuItems.map(m => m.id === id ? { ...m, ...item } : m)
      })),

      deleteMenuItem: (id) => set(s => ({
        menuItems: s.menuItems.filter(m => m.id !== id)
      })),

      addCategory: (cat) => set(s => ({
        categories: [...s.categories, { ...cat, id: uuidv4() }]
      })),

      updateCategory: (id, name) => set(s => ({
        categories: s.categories.map(c => c.id === id ? { ...c, name } : c)
      })),

      deleteCategory: (id) => set(s => ({
        categories: s.categories.filter(c => c.id !== id)
      })),

      addOrderItem: (menuItem) => {
        const items = get().activeOrderItems;
        const existing = items.find(i => i.menuItem.id === menuItem.id);
        if (existing) {
          set({
            activeOrderItems: items.map(i =>
              i.menuItem.id === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
            )
          });
        } else {
          set({ activeOrderItems: [...items, { menuItem, quantity: 1, notes: '' }] });
        }
      },

      removeOrderItem: (itemId) => set(s => ({
        activeOrderItems: s.activeOrderItems.filter(i => i.menuItem.id !== itemId)
      })),

      updateOrderItemQuantity: (itemId, qty) => {
        if (qty <= 0) {
          get().removeOrderItem(itemId);
          return;
        }
        set(s => ({
          activeOrderItems: s.activeOrderItems.map(i =>
            i.menuItem.id === itemId ? { ...i, quantity: qty } : i
          )
        }));
      },

      updateOrderItemNotes: (itemId, notes) => set(s => ({
        activeOrderItems: s.activeOrderItems.map(i =>
          i.menuItem.id === itemId ? { ...i, notes } : i
        )
      })),

      clearOrder: () => set({ activeOrderItems: [] }),

      createOrder: (params) => {
        const { activeOrderItems, currentUser } = get();
        const subtotal = activeOrderItems.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0);
        const serviceCharge = subtotal * SERVICE_CHARGE_RATE;
        const tax = (subtotal + serviceCharge) * TAX_RATE;
        const total = subtotal + serviceCharge + tax;

        const order: Order = {
          id: uuidv4(),
          orderNumber: generateOrderNumber(),
          tableNumber: params.tableNumber,
          customerName: params.customerName,
          roomNumber: params.roomNumber,
          items: [...activeOrderItems],
          subtotal,
          serviceCharge,
          tax,
          total,
          status: 'paid',
          paymentMethod: params.paymentMethod,
          cashierId: currentUser?.id || '',
          cashierName: currentUser?.name || '',
          tenantId: params.tenantId,
          createdAt: new Date().toISOString(),
          paidAt: new Date().toISOString(),
          notes: params.notes,
        };

        set(s => ({ orders: [...s.orders, order], activeOrderItems: [] }));
        return order;
      },

      voidOrder: (orderId, reason) => {
        const { currentUser } = get();
        set(s => ({
          orders: s.orders.map(o =>
            o.id === orderId
              ? { ...o, status: 'voided', voidedAt: new Date().toISOString(), voidReason: reason, voidedBy: currentUser?.name }
              : o
          )
        }));
      },

      generateReport: (month, year) => {
        const { orders, tenants, currentUser } = get();
        const filteredOrders = orders.filter(o => {
          const d = new Date(o.createdAt);
          return d.getMonth() + 1 === month && d.getFullYear() === year && o.status === 'paid';
        });

        const tenantBreakdown = tenants.map(t => {
          const tOrders = filteredOrders.filter(o => o.tenantId === t.id || (!o.tenantId && t.id === tenants[0]?.id));
          const revenue = tOrders.reduce((s, o) => s + o.subtotal, 0);
          const serviceCharge = tOrders.reduce((s, o) => s + o.serviceCharge, 0);
          const tax = tOrders.reduce((s, o) => s + o.tax, 0);
          const commission = revenue * (t.commissionRate / 100);
          return {
            tenantId: t.id,
            tenantName: t.name,
            revenue,
            serviceCharge,
            tax,
            commission,
            netRevenue: revenue + serviceCharge + tax - commission,
            orderCount: tOrders.length,
          };
        });

        const report: Report = {
          id: uuidv4(),
          month,
          year,
          orders: filteredOrders,
          totalRevenue: filteredOrders.reduce((s, o) => s + o.subtotal, 0),
          totalServiceCharge: filteredOrders.reduce((s, o) => s + o.serviceCharge, 0),
          totalTax: filteredOrders.reduce((s, o) => s + o.tax, 0),
          tenantBreakdown,
          generatedAt: new Date().toISOString(),
          generatedBy: currentUser?.name || '',
          isVoided: false,
        };

        set(s => ({ reports: [...s.reports, report] }));
        return report;
      },

      voidReport: (reportId, reason) => {
        const { currentUser } = get();
        set(s => ({
          reports: s.reports.map(r =>
            r.id === reportId
              ? { ...r, isVoided: true, voidReason: reason, voidedAt: new Date().toISOString(), voidedBy: currentUser?.name }
              : r
          )
        }));
      },

      setView: (view) => set({ currentView: view }),
      setSelectedTenant: (id) => set({ selectedTenantId: id }),
    }),
    {
      name: 'hotel-pos-store',
    }
  )
);
