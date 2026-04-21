import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency, formatDate } from '../utils/format';
import type { Order, PaymentMethod } from '../types';
import {
  Search, Plus, Minus, Trash2, ShoppingCart, Printer,
  CreditCard, Banknote, Smartphone, BedDouble, X,
  CheckCircle2, StickyNote,
  XCircle, AlertTriangle, Receipt
} from 'lucide-react';
import { PrintReceipt } from './PrintReceipt';

const SERVICE_CHARGE = 0.10;
const TAX_RATE = 0.11;

export const Cashier: React.FC = () => {
  const {
    menuItems, tenants, categories, activeOrderItems,
    addOrderItem, removeOrderItem, updateOrderItemQuantity,
    updateOrderItemNotes, clearOrder, createOrder, orders, voidOrder,
    currentUser
  } = useStore();

  const [selectedTenantFilter, setSelectedTenantFilter] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [showReceipt, setShowReceipt] = useState<Order | null>(null);
  const [showVoid, setShowVoid] = useState<Order | null>(null);
  const [voidReason, setVoidReason] = useState('');
  const [showOrderHistory, setShowOrderHistory] = useState(false);
  const [noteItemId, setNoteItemId] = useState<string | null>(null);

  // Checkout form
  const [tableNumber, setTableNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [notes, setNotes] = useState('');
  const [activeTenantId, _setActiveTenantId] = useState<string>('');

  const filteredItems = menuItems.filter(item => {
    if (!item.available) return false;
    if (selectedTenantFilter !== 'all' && item.tenantId !== selectedTenantFilter) return false;
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const availableCategories = categories.filter(c =>
    selectedTenantFilter === 'all' || c.tenantId === selectedTenantFilter
  );

  const subtotal = activeOrderItems.reduce((s, i) => s + i.menuItem.price * i.quantity, 0);
  const serviceCharge = subtotal * SERVICE_CHARGE;
  const tax = (subtotal + serviceCharge) * TAX_RATE;
  const total = subtotal + serviceCharge + tax;

  const handleCheckout = () => {
    if (!tableNumber || !customerName) return;
    const tenantId = activeOrderItems[0]?.menuItem.tenantId || activeTenantId;
    const order = createOrder({ tableNumber, customerName, roomNumber, paymentMethod, notes, tenantId });
    setShowCheckout(false);
    setShowReceipt(order);
    setTableNumber('');
    setCustomerName('');
    setRoomNumber('');
    setNotes('');
    setPaymentMethod('cash');
  };

  const handleVoid = () => {
    if (!showVoid || !voidReason.trim()) return;
    voidOrder(showVoid.id, voidReason);
    setShowVoid(null);
    setVoidReason('');
  };

  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 20);

  const paymentIcons: Record<PaymentMethod, React.ReactNode> = {
    cash: <Banknote size={18} />, card: <CreditCard size={18} />,
    transfer: <Smartphone size={18} />, room_charge: <BedDouble size={18} />
  };
  const paymentLabels: Record<PaymentMethod, string> = {
    cash: 'Tunai', card: 'Kartu', transfer: 'Transfer', room_charge: 'Kamar'
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Left: Menu */}
      <div className="flex-1 flex flex-col bg-slate-50 min-w-0">
        {/* Filters */}
        <div className="p-4 bg-white border-b border-slate-200 space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Cari menu..."
                className="w-full pl-9 pr-4 py-2 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white transition-all"
              />
            </div>
            <button
              onClick={() => setShowOrderHistory(true)}
              className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-medium text-slate-700 transition-colors flex-shrink-0"
            >
              <Receipt size={16} />
              <span className="hidden sm:inline">Riwayat</span>
            </button>
          </div>

          {/* Tenant tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
            <button
              onClick={() => { setSelectedTenantFilter('all'); setSelectedCategory('all'); }}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${selectedTenantFilter === 'all' ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'}`}
            >
              Semua Tenant
            </button>
            {tenants.filter(t => t.active).map(t => (
              <button
                key={t.id}
                onClick={() => { setSelectedTenantFilter(t.id); setSelectedCategory('all'); }}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${selectedTenantFilter === t.id ? 'text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'}`}
                style={selectedTenantFilter === t.id ? { background: t.color } : {}}
              >
                {t.name}
              </button>
            ))}
          </div>

          {/* Category tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${selectedCategory === 'all' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'}`}
            >
              Semua
            </button>
            {availableCategories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${selectedCategory === cat.id ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <ShoppingCart size={48} className="opacity-20 mb-3" />
              <p className="text-sm">Tidak ada menu ditemukan</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {filteredItems.map(item => {
                const tenant = tenants.find(t => t.id === item.tenantId);
                const inCart = activeOrderItems.find(i => i.menuItem.id === item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => addOrderItem(item)}
                    className={`relative bg-white rounded-xl p-4 text-left shadow-sm border-2 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-95 ${inCart ? 'border-blue-400 bg-blue-50' : 'border-transparent hover:border-slate-200'}`}
                  >
                    {inCart && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-bold">
                        {inCart.quantity}
                      </div>
                    )}
                    <div className="w-10 h-10 rounded-lg mb-3 flex items-center justify-center text-xl" style={{ background: tenant?.color + '20' }}>
                      🍽️
                    </div>
                    <p className="text-sm font-semibold text-slate-800 leading-tight mb-1">{item.name}</p>
                    <p className="text-xs text-slate-400 mb-2 line-clamp-1">{item.description}</p>
                    <p className="text-sm font-bold text-blue-600">{formatCurrency(item.price)}</p>
                    {tenant && (
                      <div className="mt-2">
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: tenant.color + '20', color: tenant.color }}>
                          {tenant.name}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-80 xl:w-96 bg-white border-l border-slate-200 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <ShoppingCart size={18} className="text-blue-500" />
              Pesanan
            </h3>
            {activeOrderItems.length > 0 && (
              <button onClick={clearOrder} className="text-xs text-red-500 hover:text-red-700 transition-colors">
                Kosongkan
              </button>
            )}
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto">
          {activeOrderItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-6">
              <ShoppingCart size={40} className="opacity-20 mb-3" />
              <p className="text-sm text-center">Tap item menu untuk menambahkan ke pesanan</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50 p-2">
              {activeOrderItems.map(item => (
                <div key={item.menuItem.id} className="py-3 px-2">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{item.menuItem.name}</p>
                      <p className="text-xs text-blue-600 font-semibold">{formatCurrency(item.menuItem.price)}</p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => updateOrderItemQuantity(item.menuItem.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-7 text-center text-sm font-semibold text-slate-800">{item.quantity}</span>
                      <button
                        onClick={() => updateOrderItemQuantity(item.menuItem.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-600 flex items-center justify-center transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                      <button
                        onClick={() => removeOrderItem(item.menuItem.id)}
                        className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition-colors ml-1"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <button
                      onClick={() => setNoteItemId(noteItemId === item.menuItem.id ? null : item.menuItem.id)}
                      className="text-xs text-slate-400 hover:text-blue-500 flex items-center gap-1 transition-colors"
                    >
                      <StickyNote size={10} />
                      {item.notes ? 'Edit catatan' : 'Tambah catatan'}
                    </button>
                    <p className="text-xs font-semibold text-slate-700">{formatCurrency(item.menuItem.price * item.quantity)}</p>
                  </div>
                  {noteItemId === item.menuItem.id && (
                    <input
                      type="text"
                      value={item.notes}
                      onChange={e => updateOrderItemNotes(item.menuItem.id, e.target.value)}
                      placeholder="Catatan khusus..."
                      className="mt-2 w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400"
                      onBlur={() => setNoteItemId(null)}
                      autoFocus
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        {activeOrderItems.length > 0 && (
          <div className="border-t border-slate-100 p-4 space-y-2">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Service Charge (10%)</span>
                <span>{formatCurrency(serviceCharge)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Pajak Daerah (11%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-200 pt-2 mt-2">
                <span>Total</span>
                <span className="text-blue-600">{formatCurrency(total)}</span>
              </div>
            </div>
            <button
              onClick={() => setShowCheckout(true)}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all duration-200 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
            >
              <CreditCard size={18} />
              Bayar {formatCurrency(total)}
            </button>
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-modal-in">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">Proses Pembayaran</h3>
              <button onClick={() => setShowCheckout(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">No. Meja *</label>
                  <input
                    value={tableNumber}
                    onChange={e => setTableNumber(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Contoh: 5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">No. Kamar</label>
                  <input
                    value={roomNumber}
                    onChange={e => setRoomNumber(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Opsional"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Nama Pelanggan *</label>
                <input
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder="Nama pelanggan"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Metode Pembayaran</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['cash', 'card', 'transfer', 'room_charge'] as PaymentMethod[]).map(method => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all text-xs font-medium ${paymentMethod === method ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}
                    >
                      {paymentIcons[method]}
                      {paymentLabels[method]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Catatan</label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                  placeholder="Catatan tambahan..."
                />
              </div>

              <div className="bg-slate-50 rounded-xl p-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                <div className="flex justify-between text-slate-600"><span>Service (10%)</span><span>{formatCurrency(serviceCharge)}</span></div>
                <div className="flex justify-between text-slate-600"><span>Pajak (11%)</span><span>{formatCurrency(tax)}</span></div>
                <div className="flex justify-between font-bold text-slate-900 border-t border-slate-200 pt-2 mt-2 text-base">
                  <span>Total Bayar</span><span className="text-blue-600">{formatCurrency(total)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={!tableNumber || !customerName}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
              >
                <CheckCircle2 size={18} />
                Konfirmasi Pembayaran
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && (
        <PrintReceipt order={showReceipt} onClose={() => setShowReceipt(null)} />
      )}

      {/* Order History Modal */}
      {showOrderHistory && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl max-h-[85vh] flex flex-col animate-modal-in">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">Riwayat Transaksi</h3>
              <button onClick={() => setShowOrderHistory(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
              {recentOrders.length === 0 ? (
                <div className="p-8 text-center text-slate-400">Belum ada transaksi</div>
              ) : recentOrders.map(order => (
                <div key={order.id} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${order.status === 'paid' ? 'bg-emerald-100' : 'bg-red-100'}`}>
                      {order.status === 'paid' ? <CheckCircle2 size={16} className="text-emerald-600" /> : <XCircle size={16} className="text-red-500" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{order.orderNumber}</p>
                      <p className="text-xs text-slate-500">{order.customerName} · {formatDate(order.createdAt)}</p>
                      {order.status === 'voided' && <p className="text-xs text-red-500">Void: {order.voidReason}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-800">{formatCurrency(order.total)}</p>
                      <p className="text-xs text-slate-400 capitalize">{order.paymentMethod?.replace('_', ' ')}</p>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <button
                        onClick={() => setShowReceipt(order)}
                        className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors"
                        title="Print"
                      >
                        <Printer size={14} />
                      </button>
                      {order.status === 'paid' && (currentUser?.role === 'admin' || currentUser?.role === 'manager') && (
                        <button
                          onClick={() => { setShowVoid(order); setShowOrderHistory(false); }}
                          className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors"
                          title="Void"
                        >
                          <XCircle size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Void Modal */}
      {showVoid && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl animate-modal-in">
            <div className="p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={24} className="text-red-500" />
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Void Transaksi</h3>
              <p className="text-sm text-slate-500 mb-4">
                Anda akan void transaksi <strong>{showVoid.orderNumber}</strong> senilai <strong>{formatCurrency(showVoid.total)}</strong>
              </p>
              <textarea
                value={voidReason}
                onChange={e => setVoidReason(e.target.value)}
                rows={3}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none mb-4"
                placeholder="Alasan void transaksi..."
              />
              <div className="flex gap-2">
                <button
                  onClick={() => { setShowVoid(null); setVoidReason(''); }}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleVoid}
                  disabled={!voidReason.trim()}
                  className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
                >
                  Void
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
