import React from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/format';
import {
  TrendingUp, ShoppingBag, Building2,
  ArrowUpRight, Clock, CheckCircle2, XCircle,
  DollarSign, Receipt
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export const Dashboard: React.FC = () => {
  const { orders, tenants, users, menuItems } = useStore();

  const today = new Date();
  const todayStr = today.toDateString();

  const todayOrders = orders.filter(o => new Date(o.createdAt).toDateString() === todayStr && o.status === 'paid');
  const todayRevenue = todayOrders.reduce((s, o) => s + o.total, 0);
  const monthOrders = orders.filter(o => {
    const d = new Date(o.createdAt);
    return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear() && o.status === 'paid';
  });
  const monthRevenue = monthOrders.reduce((s, o) => s + o.total, 0);
  const voidedToday = orders.filter(o => new Date(o.createdAt).toDateString() === todayStr && o.status === 'voided').length;

  // Last 7 days
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dayOrders = orders.filter(o => new Date(o.createdAt).toDateString() === d.toDateString() && o.status === 'paid');
    return {
      day: d.toLocaleDateString('id-ID', { weekday: 'short' }),
      revenue: dayOrders.reduce((s, o) => s + o.total, 0),
      orders: dayOrders.length,
    };
  });

  // Tenant breakdown today
  const tenantData = tenants.map(t => {
    const tOrders = monthOrders.filter(o => o.tenantId === t.id);
    return {
      name: t.name.split(' ')[0],
      revenue: tOrders.reduce((s, o) => s + o.total, 0),
      orders: tOrders.length,
    };
  }).filter(t => t.revenue > 0);

  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  const stats = [
    { label: 'Pendapatan Hari Ini', value: formatCurrency(todayRevenue), icon: <DollarSign size={22} />, color: 'from-blue-500 to-blue-600', change: '+12%', sub: `${todayOrders.length} transaksi` },
    { label: 'Pendapatan Bulan Ini', value: formatCurrency(monthRevenue), icon: <TrendingUp size={22} />, color: 'from-emerald-500 to-emerald-600', change: '+8%', sub: `${monthOrders.length} transaksi` },
    { label: 'Total Menu', value: menuItems.filter(m => m.available).length.toString(), icon: <ShoppingBag size={22} />, color: 'from-violet-500 to-violet-600', change: '', sub: `${menuItems.length} total item` },
    { label: 'Total Tenant Aktif', value: tenants.filter(t => t.active).length.toString(), icon: <Building2 size={22} />, color: 'from-amber-500 to-amber-600', change: '', sub: `${tenants.length} tenant terdaftar` },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-transparent" />
        <div className="relative">
          <h1 className="text-xl font-bold">Selamat Datang di HotelPOS 👋</h1>
          <p className="text-slate-300 text-sm mt-1">
            {today.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <div className="flex gap-4 mt-4">
            <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
              <p className="text-xs text-slate-300">Pesanan Hari Ini</p>
              <p className="text-2xl font-bold">{todayOrders.length}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
              <p className="text-xs text-slate-300">Dibatalkan</p>
              <p className="text-2xl font-bold text-red-400">{voidedToday}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
              <p className="text-xs text-slate-300">Pengguna Aktif</p>
              <p className="text-2xl font-bold">{users.filter(u => u.active).length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-300 group">
            <div className="flex items-start justify-between">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                {stat.icon}
              </div>
              {stat.change && (
                <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-1 rounded-full">
                  <ArrowUpRight size={12} />
                  {stat.change}
                </span>
              )}
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
              <p className="text-sm font-medium text-slate-600 mt-0.5">{stat.label}</p>
              <p className="text-xs text-slate-400 mt-1">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-slate-800">Pendapatan 7 Hari Terakhir</h3>
              <p className="text-xs text-slate-500">Total termasuk pajak & service</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              Pendapatan
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={last7} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(v: unknown) => [formatCurrency(Number(v)), 'Pendapatan']}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="revenue" fill="#3B82F6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tenant Pie */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-1">Distribusi Tenant</h3>
          <p className="text-xs text-slate-500 mb-4">Bulan ini</p>
          {tenantData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={tenantData} dataKey="revenue" cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={4}>
                    {tenantData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: unknown) => formatCurrency(Number(v))} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {tenantData.map((t, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-slate-600">{t.name}</span>
                    </div>
                    <span className="font-medium text-slate-800">{formatCurrency(t.revenue)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm">Belum ada data</div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Transaksi Terbaru</h3>
          <button
            onClick={() => useStore.getState().setView('cashier')}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
          >
            Lihat Semua →
          </button>
        </div>
        <div className="divide-y divide-slate-50">
          {recentOrders.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <Receipt size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">Belum ada transaksi</p>
            </div>
          ) : recentOrders.map(order => (
            <div key={order.id} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${order.status === 'paid' ? 'bg-emerald-100' : 'bg-red-100'}`}>
                  {order.status === 'paid' ? <CheckCircle2 size={16} className="text-emerald-600" /> : <XCircle size={16} className="text-red-500" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{order.orderNumber}</p>
                  <p className="text-xs text-slate-500">{order.customerName} · Meja {order.tableNumber}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-800">{formatCurrency(order.total)}</p>
                <p className="text-xs text-slate-400 flex items-center gap-1 justify-end">
                  <Clock size={10} />
                  {new Date(order.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
