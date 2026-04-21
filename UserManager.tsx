import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatDate } from '../utils/format';
import type { User, UserRole } from '../types';
import {
  Plus, Edit2, Trash2, X, Check, Users,
  Shield, ShieldCheck, ShieldAlert, Eye, EyeOff,
  ToggleLeft, ToggleRight, AlertTriangle, Mail, Phone
} from 'lucide-react';

interface UserForm {
  name: string;
  username: string;
  password: string;
  role: UserRole;
  email: string;
  phone: string;
  active: boolean;
}

const emptyForm: UserForm = {
  name: '', username: '', password: '', role: 'cashier', email: '', phone: '', active: true
};

const roleConfig: Record<UserRole, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  admin: { label: 'Administrator', icon: <ShieldAlert size={14} />, color: 'text-red-700', bg: 'bg-red-100' },
  manager: { label: 'Manager', icon: <ShieldCheck size={14} />, color: 'text-blue-700', bg: 'bg-blue-100' },
  cashier: { label: 'Kasir', icon: <Shield size={14} />, color: 'text-emerald-700', bg: 'bg-emerald-100' },
};

export const UserManager: React.FC = () => {
  const { users, addUser, updateUser, deleteUser, currentUser } = useStore();

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<User | null>(null);

  const openForm = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setForm({ name: user.name, username: user.username, password: user.password, role: user.role, email: user.email, phone: user.phone, active: user.active });
    } else {
      setEditingUser(null);
      setForm(emptyForm);
    }
    setShowPassword(false);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.username.trim() || !form.password.trim()) return;
    if (editingUser) {
      updateUser(editingUser.id, form);
    } else {
      addUser(form);
    }
    setShowForm(false);
    setForm(emptyForm);
  };

  const canDelete = (user: User) => user.id !== currentUser?.id;

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Manajemen Pengguna</h2>
          <p className="text-sm text-slate-500 mt-0.5">{users.filter(u => u.active).length} pengguna aktif dari {users.length} total</p>
        </div>
        <button
          onClick={() => openForm()}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-all shadow-lg shadow-blue-500/25 hover:scale-105"
        >
          <Plus size={16} />
          Tambah Pengguna
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {(['admin', 'manager', 'cashier'] as UserRole[]).map(role => {
          const count = users.filter(u => u.role === role).length;
          const cfg = roleConfig[role];
          return (
            <div key={role} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium mb-2 ${cfg.bg} ${cfg.color}`}>
                {cfg.icon}
                {cfg.label}
              </div>
              <p className="text-2xl font-bold text-slate-800">{count}</p>
              <p className="text-xs text-slate-500">pengguna</p>
            </div>
          );
        })}
      </div>

      {/* User Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Pengguna</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Username</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Role</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Kontak</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    <Users size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm">Tidak ada pengguna</p>
                  </td>
                </tr>
              ) : users.map(user => {
                const cfg = roleConfig[user.role];
                const isCurrentUser = user.id === currentUser?.id;
                return (
                  <tr key={user.id} className={`hover:bg-slate-50 transition-colors group ${isCurrentUser ? 'bg-blue-50/30' : ''}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800 flex items-center gap-1.5">
                            {user.name}
                            {isCurrentUser && <span className="text-xs text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded-full">(Anda)</span>}
                          </p>
                          <p className="text-xs text-slate-400">{formatDate(user.createdAt)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm text-slate-700 bg-slate-100 px-2 py-1 rounded-lg">{user.username}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                        {cfg.icon}
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="space-y-0.5">
                        {user.email && (
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Mail size={11} />
                            {user.email}
                          </div>
                        )}
                        {user.phone && (
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Phone size={11} />
                            {user.phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => !isCurrentUser && updateUser(user.id, { active: !user.active })}
                        disabled={isCurrentUser}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${user.active ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'} ${isCurrentUser ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        {user.active ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                        {user.active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openForm(user)}
                          className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors"
                        >
                          <Edit2 size={14} />
                        </button>
                        {canDelete(user) && (
                          <button
                            onClick={() => setDeleteConfirm(user)}
                            className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-modal-in">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">{editingUser ? 'Edit Pengguna' : 'Tambah Pengguna'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Nama Lengkap *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="Nama lengkap" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Username *</label>
                  <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 font-mono" placeholder="username" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Role *</label>
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value as UserRole })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                    <option value="cashier">Kasir</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Password *</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 pr-10" placeholder="Password" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Email</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="email@hotel.com" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">No. Telepon</label>
                <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="08xxxxxxxx" />
              </div>
              <div>
                <button onClick={() => setForm({ ...form, active: !form.active })}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${form.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {form.active ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                  {form.active ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Batal</button>
                <button onClick={handleSave} disabled={!form.name || !form.username || !form.password}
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
            <h3 className="font-semibold text-slate-800 mb-2">Hapus Pengguna</h3>
            <p className="text-sm text-slate-500 mb-5">Hapus pengguna <strong>{deleteConfirm.name}</strong>? Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Batal</button>
              <button onClick={() => { deleteUser(deleteConfirm.id); setDeleteConfirm(null); }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
