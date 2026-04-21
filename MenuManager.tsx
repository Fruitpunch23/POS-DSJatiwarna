import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/format';
import type { MenuItem, Category } from '../types';
import {
  Plus, Edit2, Trash2, X, Search, Check,
  UtensilsCrossed, Tag, ToggleLeft, ToggleRight
} from 'lucide-react';

interface MenuForm {
  name: string;
  price: string;
  category: string;
  tenantId: string;
  description: string;
  available: boolean;
}

interface CatForm {
  name: string;
  tenantId: string;
}

const emptyMenuForm: MenuForm = { name: '', price: '', category: '', tenantId: '', description: '', available: true };
const emptyCatForm: CatForm = { name: '', tenantId: '' };

export const MenuManager: React.FC = () => {
  const { menuItems, categories, tenants, addMenuItem, updateMenuItem, deleteMenuItem, addCategory, updateCategory, deleteCategory } = useStore();

  const [activeTab, setActiveTab] = useState<'menu' | 'category'>('menu');
  const [search, setSearch] = useState('');
  const [filterTenant, setFilterTenant] = useState('all');
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [showCatForm, setShowCatForm] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [menuForm, setMenuForm] = useState<MenuForm>(emptyMenuForm);
  const [catForm, setCatForm] = useState<CatForm>(emptyCatForm);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filteredMenus = menuItems.filter(m => {
    if (filterTenant !== 'all' && m.tenantId !== filterTenant) return false;
    if (search && !m.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const openMenuForm = (item?: MenuItem) => {
    if (item) {
      setEditingMenu(item);
      setMenuForm({ name: item.name, price: item.price.toString(), category: item.category, tenantId: item.tenantId, description: item.description, available: item.available });
    } else {
      setEditingMenu(null);
      setMenuForm(emptyMenuForm);
    }
    setShowMenuForm(true);
  };

  const openCatForm = (cat?: Category) => {
    if (cat) {
      setEditingCat(cat);
      setCatForm({ name: cat.name, tenantId: cat.tenantId });
    } else {
      setEditingCat(null);
      setCatForm(emptyCatForm);
    }
    setShowCatForm(true);
  };

  const handleMenuSave = () => {
    if (!menuForm.name || !menuForm.price || !menuForm.tenantId) return;
    const data = { ...menuForm, price: parseFloat(menuForm.price) };
    if (editingMenu) {
      updateMenuItem(editingMenu.id, data);
    } else {
      addMenuItem(data);
    }
    setShowMenuForm(false);
    setMenuForm(emptyMenuForm);
  };

  const handleCatSave = () => {
    if (!catForm.name || !catForm.tenantId) return;
    if (editingCat) {
      updateCategory(editingCat.id, catForm.name);
    } else {
      addCategory(catForm);
    }
    setShowCatForm(false);
    setCatForm(emptyCatForm);
  };

  const getCategoryName = (id: string) => categories.find(c => c.id === id)?.name || '-';
  const getTenantName = (id: string) => tenants.find(t => t.id === id)?.name || '-';
  const getTenantColor = (id: string) => tenants.find(t => t.id === id)?.color || '#94a3b8';

  const filteredCategories = categories.filter(c => filterTenant === 'all' || c.tenantId === filterTenant);

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Manajemen Menu</h2>
          <p className="text-sm text-slate-500 mt-0.5">{menuItems.length} item menu · {categories.length} kategori</p>
        </div>
        <button
          onClick={() => activeTab === 'menu' ? openMenuForm() : openCatForm()}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-all shadow-lg shadow-blue-500/25 hover:scale-105"
        >
          <Plus size={16} />
          {activeTab === 'menu' ? 'Tambah Menu' : 'Tambah Kategori'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit mb-5">
        {[{ id: 'menu', label: 'Menu Item', icon: <UtensilsCrossed size={15} /> }, { id: 'category', label: 'Kategori', icon: <Tag size={15} /> }].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as 'menu' | 'category')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari..."
            className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-48"
          />
        </div>
        <select
          value={filterTenant}
          onChange={e => setFilterTenant(e.target.value)}
          className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="all">Semua Tenant</option>
          {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>

      {/* Menu Table */}
      {activeTab === 'menu' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Nama Item</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Tenant</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Kategori</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Harga</th>
                  <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                  <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredMenus.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400">
                      <UtensilsCrossed size={32} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Tidak ada menu</p>
                    </td>
                  </tr>
                ) : filteredMenus.map(item => {
                  const color = getTenantColor(item.tenantId);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg flex items-center justify-center text-base flex-shrink-0" style={{ background: color + '20' }}>
                            🍽️
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{item.name}</p>
                            <p className="text-xs text-slate-400 line-clamp-1">{item.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: color + '20', color }}>
                          {getTenantName(item.tenantId)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">{getCategoryName(item.category)}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-slate-800 text-right">{formatCurrency(item.price)}</td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => updateMenuItem(item.id, { available: !item.available })}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${item.available ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                        >
                          {item.available ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                          {item.available ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openMenuForm(item)}
                            className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(item.id)}
                            className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Category Table */}
      {activeTab === 'category' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Nama Kategori</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Tenant</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredCategories.length === 0 ? (
                  <tr><td colSpan={3} className="text-center py-12 text-slate-400 text-sm">Tidak ada kategori</td></tr>
                ) : filteredCategories.map(cat => {
                  const color = getTenantColor(cat.tenantId);
                  return (
                    <tr key={cat.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: color + '20' }}>
                            <Tag size={14} style={{ color }} />
                          </div>
                          <span className="text-sm font-medium text-slate-800">{cat.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: color + '20', color }}>
                          {getTenantName(cat.tenantId)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openCatForm(cat)} className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => setDeleteConfirm('cat_' + cat.id)} className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Menu Form Modal */}
      {showMenuForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-modal-in">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">{editingMenu ? 'Edit Menu' : 'Tambah Menu'}</h3>
              <button onClick={() => setShowMenuForm(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Nama Menu *</label>
                <input value={menuForm.name} onChange={e => setMenuForm({ ...menuForm, name: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="Nama item menu" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Harga (Rp) *</label>
                  <input type="number" value={menuForm.price} onChange={e => setMenuForm({ ...menuForm, price: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="0" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Tenant *</label>
                  <select value={menuForm.tenantId} onChange={e => setMenuForm({ ...menuForm, tenantId: e.target.value, category: '' })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                    <option value="">Pilih Tenant</option>
                    {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Kategori</label>
                <select value={menuForm.category} onChange={e => setMenuForm({ ...menuForm, category: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                  <option value="">Pilih Kategori</option>
                  {categories.filter(c => c.tenantId === menuForm.tenantId).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Deskripsi</label>
                <textarea value={menuForm.description} onChange={e => setMenuForm({ ...menuForm, description: e.target.value })}
                  rows={2} className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none" placeholder="Deskripsi singkat menu" />
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setMenuForm({ ...menuForm, available: !menuForm.available })}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${menuForm.available ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {menuForm.available ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                  {menuForm.available ? 'Tersedia' : 'Tidak Tersedia'}
                </button>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowMenuForm(false)}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Batal</button>
                <button onClick={handleMenuSave} disabled={!menuForm.name || !menuForm.price || !menuForm.tenantId}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                  <Check size={16} />Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category Form Modal */}
      {showCatForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl animate-modal-in">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">{editingCat ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
              <button onClick={() => setShowCatForm(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Nama Kategori *</label>
                <input value={catForm.name} onChange={e => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="Nama kategori" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Tenant *</label>
                <select value={catForm.tenantId} onChange={e => setCatForm({ ...catForm, tenantId: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                  <option value="">Pilih Tenant</option>
                  {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowCatForm(false)}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Batal</button>
                <button onClick={handleCatSave} disabled={!catForm.name || !catForm.tenantId}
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
              <Trash2 size={20} className="text-red-500" />
            </div>
            <h3 className="font-semibold text-slate-800 mb-2">Hapus Item</h3>
            <p className="text-sm text-slate-500 mb-5">Apakah Anda yakin ingin menghapus item ini? Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Batal</button>
              <button onClick={() => {
                if (deleteConfirm.startsWith('cat_')) deleteCategory(deleteConfirm.replace('cat_', ''));
                else deleteMenuItem(deleteConfirm);
                setDeleteConfirm(null);
              }} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
