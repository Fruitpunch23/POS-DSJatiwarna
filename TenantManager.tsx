import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/format';
import type { Tenant } from '../types';
import {
  Plus, Edit2, Trash2, X, Check, Building2,
  Percent, ToggleLeft, ToggleRight, AlertTriangle,
  UtensilsCrossed, BarChart2
} from 'lucide-react';

interface TenantForm {
  name: string;
  description: string;
  commissionRate: string;
  active: boolean;
  color: string;
}

const PRESET_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316'];
const emptyForm: TenantForm = { name: '', description: '', commissionRate: '0', active: true, color: '#3B82F6' };

export const TenantManager: React.FC = () => {
  const { tenants, addTenant, updateTenant, deleteTenant, orders, menuItems } = useStore();

  const [showForm, setShowForm] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [form, setForm] = useState<TenantForm>(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState<Tenant | null>(null);

  const openForm = (tenant?: Tenant) => {
    if (tenant) {
      setEditingTenant(tenant);
      setForm({
        name: tenant.name,
        description: tenant.description,
        commissionRate: tenant.commissionRate.toString(),
        active: tenant.active,
        color: tenant.color,
      });
    } else {
      setEditingTenant(null);
      setForm(emptyForm);
    }
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    const data = {
      name: form.name,
      description: form.description,
      commissionRate: parseFloat(form.commissionRate) || 0,
      active: form.active,
      color: form.color,
    };
    if (editingTenant) {
      updateTenant(editingTenant.id, data);
    } else {
      addTenant(data);
    }
    setShowForm(false);
    setForm(emptyForm);
  };

  const getStats = (tenantId: string) => {
    const now = new Date();
    const monthOrders = orders.filter(o => {
      const d = new Date(o.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && o.status === 'paid' && o.tenantId === tenantId;
    });
    const revenue = monthOrders.reduce((s, o) => s + o.total, 0);
    const itemCount = menuItems.filter(m => m.tenantId === tenantId).length;
    return { revenue, orderCount: monthOrders.length, itemCount };
  };

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Manajemen Tenant</h2>
          <p className="text-sm text-slate-500 mt-0.5">{tenants.length} tenant terdaftar</p>
        </div>
        <button
          onClick={() => openForm()}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-all shadow-lg shadow-blue-500/25 hover:scale-105"
        >
          <Plus size={16} />
          Tambah Tenant
        </button>
      </div>

      {/* Tenant Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tenants.map(tenant => {
          const stats = getStats(tenant.id);
          return (
            <div key={tenant.id} className={`bg-white rounded-2xl shadow-sm border-2 overflow-hidden transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${tenant.active ? 'border-transparent' : 'border-slate-200 opacity-75'}`}>
              {/* Color header */}
              <div className="h-2" style={{ background: tenant.color }} />

              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md" style={{ background: tenant.color + '20' }}>
                      <Building2 size={22} style={{ color: tenant.color }} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{tenant.name}</h3>
                      <p className="text-xs text-slate-500">{tenant.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openForm(tenant)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-100 hover:text-blue-600 text-slate-600 transition-colors">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => setDeleteConfirm(tenant)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-100 hover:text-red-500 text-slate-600 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-slate-50 rounded-xl p-2.5 text-center">
                    <p className="text-xs text-slate-500">Revenue</p>
                    <p className="text-xs font-bold text-slate-800 mt-0.5">{(stats.revenue / 1000000).toFixed(1)}jt</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-2.5 text-center">
                    <p className="text-xs text-slate-500">Order</p>
                    <p className="text-sm font-bold text-slate-800">{stats.orderCount}</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-2.5 text-center">
                    <p className="text-xs text-slate-500">Menu</p>
                    <p className="text-sm font-bold text-slate-800">{stats.itemCount}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Percent size={13} className="text-slate-400" />
                    <span className="text-xs text-slate-600">Komisi: <strong>{tenant.commissionRate}%</strong></span>
                  </div>
                  <button
                    onClick={() => updateTenant(tenant.id, { active: !tenant.active })}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all ${tenant.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}
                  >
                    {tenant.active ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                    {tenant.active ? 'Aktif' : 'Nonaktif'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add card */}
        <button
          onClick={() => openForm()}
          className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-all duration-300 group"
        >
          <div className="w-12 h-12 rounded-xl border-2 border-dashed border-current flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Plus size={20} />
          </div>
          <p className="text-sm font-medium">Tambah Tenant Baru</p>
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-modal-in">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">{editingTenant ? 'Edit Tenant' : 'Tambah Tenant Baru'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Nama Tenant *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="Nama tenant" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Deskripsi</label>
                <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="Deskripsi singkat" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Komisi (%)</label>
                <div className="relative">
                  <input type="number" min="0" max="100" value={form.commissionRate} onChange={e => setForm({ ...form, commissionRate: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 pr-10" placeholder="0" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">%</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-2">Warna Identitas</label>
                <div className="flex items-center gap-2 flex-wrap">
                  {PRESET_COLORS.map(color => (
                    <button key={color} onClick={() => setForm({ ...form, color })}
                      className="w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 flex items-center justify-center"
                      style={{ background: color, borderColor: form.color === color ? '#1e40af' : 'transparent' }}>
                      {form.color === color && <Check size={14} className="text-white" />}
                    </button>
                  ))}
                  <input type="color" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })}
                    className="w-8 h-8 rounded-full cursor-pointer border-2 border-slate-200" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setForm({ ...form, active: !form.active })}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${form.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {form.active ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                  {form.active ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Batal</button>
                <button onClick={handleSave} disabled={!form.name.trim()}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                  <Check size={16} />Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center animate-modal-in">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={20} className="text-red-500" />
            </div>
            <h3 className="font-semibold text-slate-800 mb-2">Hapus Tenant</h3>
            <p className="text-sm text-slate-500 mb-2">
              Hapus <strong>{deleteConfirm.name}</strong>? Semua menu yang terkait juga akan dihapus.
            </p>
            <p className="text-xs text-red-500 mb-5">Tindakan ini tidak dapat dibatalkan!</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Batal</button>
              <button onClick={() => { deleteTenant(deleteConfirm.id); setDeleteConfirm(null); }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
