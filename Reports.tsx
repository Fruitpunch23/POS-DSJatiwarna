import React, { useState, useRef } from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency, formatDate, getMonthName, MONTH_NAMES } from '../utils/format';
import type { Report } from '../types';
import {
  BarChart3, Printer, Plus, X, AlertTriangle, CheckCircle2,
  XCircle, TrendingUp, DollarSign, FileText, Building2,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const Reports: React.FC = () => {
  const { orders, tenants, reports, generateReport, voidReport, currentUser } = useStore();

  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [showGenerate, setShowGenerate] = useState(false);
  const [showVoid, setShowVoid] = useState<Report | null>(null);
  const [voidReason, setVoidReason] = useState('');
  const [genMonth, setGenMonth] = useState(new Date().getMonth() + 1);
  const [genYear, setGenYear] = useState(new Date().getFullYear());
  const printRef = useRef<HTMLDivElement>(null);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const handleGenerate = () => {
    const report = generateReport(genMonth, genYear);
    setShowGenerate(false);
    setSelectedReport(report);
  };

  const handleVoid = () => {
    if (!showVoid || !voidReason.trim()) return;
    voidReport(showVoid.id, voidReason);
    if (selectedReport?.id === showVoid.id) {
      setSelectedReport(prev => prev ? { ...prev, isVoided: true, voidReason, voidedAt: new Date().toISOString(), voidedBy: currentUser?.name } : null);
    }
    setShowVoid(null);
    setVoidReason('');
  };

  const handlePrint = () => {
    const content = printRef.current?.innerHTML;
    if (!content) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html><html>
      <head><title>Laporan ${getMonthName(selectedReport!.month)} ${selectedReport!.year}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; font-size: 12px; padding: 20px; color: #333; }
        h1 { font-size: 18px; margin-bottom: 4px; color: #1e40af; }
        h2 { font-size: 14px; margin: 16px 0 8px; border-bottom: 2px solid #3b82f6; padding-bottom: 4px; color: #1e40af; }
        h3 { font-size: 12px; margin: 12px 0 6px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        th { background: #eff6ff; text-align: left; padding: 8px; font-size: 11px; color: #1e40af; border: 1px solid #bfdbfe; }
        td { padding: 7px 8px; border: 1px solid #e2e8f0; font-size: 11px; }
        tr:nth-child(even) td { background: #f8fafc; }
        .total-row td { font-weight: bold; background: #eff6ff !important; }
        .text-right { text-align: right; }
        .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
        .summary-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; }
        .summary-card p { color: #64748b; font-size: 10px; margin-bottom: 3px; }
        .summary-card h4 { font-size: 16px; color: #1e40af; font-weight: bold; }
        .voided { color: red; font-weight: bold; border: 2px solid red; padding: 4px 8px; display: inline-block; transform: rotate(-5deg); }
        @media print { .no-print { display: none !important; } }
      </style></head><body>${content}</body></html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  // Monthly chart data
  const monthlyData = MONTH_NAMES.map((name, i) => {
    const month = i + 1;
    const year = new Date().getFullYear();
    const monthOrders = orders.filter(o => {
      const d = new Date(o.createdAt);
      return d.getMonth() + 1 === month && d.getFullYear() === year && o.status === 'paid';
    });
    return { month: name.slice(0, 3), revenue: monthOrders.reduce((s, o) => s + o.total, 0), orders: monthOrders.length };
  });

  const sortedReports = [...reports].sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.month - a.month;
  });

  return (
    <div className="p-4 lg:p-6 flex gap-6">
      {/* Left: Report list */}
      <div className={`${selectedReport ? 'hidden lg:flex lg:w-72' : 'flex-1'} flex-col gap-4`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Laporan</h2>
            <p className="text-sm text-slate-500 mt-0.5">{reports.length} laporan dibuat</p>
          </div>
          <button
            onClick={() => setShowGenerate(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-all shadow-lg shadow-blue-500/25 hover:scale-105"
          >
            <Plus size={16} />
            Buat Laporan
          </button>
        </div>

        {/* Monthly Overview Chart */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 text-sm mb-3">Overview Tahun {currentYear}</h3>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={monthlyData} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                formatter={(v: unknown) => [formatCurrency(Number(v)), 'Pendapatan']}
                contentStyle={{ borderRadius: '8px', border: 'none', fontSize: '11px' }}
              />
              <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Reports List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex-1">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-700 text-sm">Daftar Laporan</h3>
          </div>
          <div className="divide-y divide-slate-50 overflow-y-auto max-h-[400px]">
            {sortedReports.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <FileText size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">Belum ada laporan</p>
              </div>
            ) : sortedReports.map(report => (
              <button
                key={report.id}
                onClick={() => setSelectedReport(report)}
                className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${selectedReport?.id === report.id ? 'bg-blue-50' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {report.isVoided ? (
                      <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                        <XCircle size={12} className="text-red-500" />
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
                        <CheckCircle2 size={12} className="text-emerald-600" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-slate-800">{getMonthName(report.month)} {report.year}</p>
                      <p className="text-xs text-slate-400">{report.orders.length} transaksi</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">{formatCurrency(report.totalRevenue + report.totalServiceCharge + report.totalTax)}</p>
                    {report.isVoided && <span className="text-xs text-red-500 font-medium">VOID</span>}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Report Detail */}
      {selectedReport && (
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedReport(null)}
                className="lg:hidden p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X size={18} />
              </button>
              <div>
                <h3 className="font-bold text-slate-800">Laporan {getMonthName(selectedReport.month)} {selectedReport.year}</h3>
                <p className="text-xs text-slate-500">Dibuat {formatDate(selectedReport.generatedAt)} · oleh {selectedReport.generatedBy}</p>
              </div>
              {selectedReport.isVoided && (
                <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full border border-red-200 animate-pulse">
                  VOID
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                <Printer size={15} />
                Print
              </button>
              {!selectedReport.isVoided && (currentUser?.role === 'admin' || currentUser?.role === 'manager') && (
                <button
                  onClick={() => setShowVoid(selectedReport)}
                  className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors"
                >
                  <XCircle size={15} />
                  Void Laporan
                </button>
              )}
            </div>
          </div>

          {/* Print Content */}
          <div ref={printRef} className="space-y-4">
            {/* Header for print */}
            <div className="hidden-on-screen bg-white rounded-2xl p-5 shadow-sm border border-slate-100 print-show">
              <h1 className="text-xl font-bold text-blue-700">🏨 HOTEL RESTAURANT POS</h1>
              <p className="text-sm text-slate-600">Laporan Bulanan: {getMonthName(selectedReport.month)} {selectedReport.year}</p>
              <p className="text-xs text-slate-400">Dibuat: {formatDate(selectedReport.generatedAt)} · {selectedReport.generatedBy}</p>
              {selectedReport.isVoided && (
                <div className="mt-2 text-red-600 font-bold border-2 border-red-500 inline-block px-3 py-1 rounded">
                  *** LAPORAN INI TELAH DIVOID ***<br />
                  Alasan: {selectedReport.voidReason}
                </div>
              )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Total Omset', value: selectedReport.totalRevenue, icon: <DollarSign size={18} />, color: 'from-blue-500 to-blue-600' },
                { label: 'Service Charge', value: selectedReport.totalServiceCharge, icon: <TrendingUp size={18} />, color: 'from-emerald-500 to-emerald-600' },
                { label: 'Pajak Daerah', value: selectedReport.totalTax, icon: <FileText size={18} />, color: 'from-amber-500 to-amber-600' },
              ].map((card, i) => (
                <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white mb-3 shadow`}>
                    {card.icon}
                  </div>
                  <p className="text-xs text-slate-500">{card.label}</p>
                  <p className="text-lg font-bold text-slate-800 mt-0.5">{formatCurrency(card.value)}</p>
                </div>
              ))}
            </div>

            {/* Grand Total */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-5 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Total Pendapatan Bersih</p>
                  <p className="text-3xl font-bold mt-1">{formatCurrency(selectedReport.totalRevenue + selectedReport.totalServiceCharge + selectedReport.totalTax)}</p>
                </div>
                <div className="text-right">
                  <p className="text-blue-100 text-sm">{selectedReport.orders.length} Transaksi</p>
                  <p className="text-blue-200 text-xs mt-1">{getMonthName(selectedReport.month)} {selectedReport.year}</p>
                </div>
              </div>
            </div>

            {/* Tenant Breakdown */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                <Building2 size={16} className="text-blue-500" />
                <h3 className="font-semibold text-slate-800">Perincian per Tenant</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Tenant</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Order</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Omset</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Service</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Pajak</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Komisi</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Total Bersih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {selectedReport.tenantBreakdown.map((tb, i) => {
                      const tenant = tenants.find(t => t.id === tb.tenantId);
                      return (
                        <tr key={i} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: tenant?.color || '#94a3b8' }} />
                              <span className="text-sm font-medium text-slate-800">{tb.tenantName}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right text-sm text-slate-600">{tb.orderCount}</td>
                          <td className="px-4 py-3 text-right text-sm text-slate-800">{formatCurrency(tb.revenue)}</td>
                          <td className="px-4 py-3 text-right text-sm text-slate-600">{formatCurrency(tb.serviceCharge)}</td>
                          <td className="px-4 py-3 text-right text-sm text-slate-600">{formatCurrency(tb.tax)}</td>
                          <td className="px-4 py-3 text-right text-sm text-red-600">-{formatCurrency(tb.commission)}</td>
                          <td className="px-4 py-3 text-right text-sm font-semibold text-emerald-700">{formatCurrency(tb.netRevenue)}</td>
                        </tr>
                      );
                    })}
                    <tr className="bg-slate-50 font-bold border-t-2 border-slate-200">
                      <td className="px-4 py-3 text-sm">TOTAL</td>
                      <td className="px-4 py-3 text-right text-sm">{selectedReport.orders.length}</td>
                      <td className="px-4 py-3 text-right text-sm">{formatCurrency(selectedReport.totalRevenue)}</td>
                      <td className="px-4 py-3 text-right text-sm">{formatCurrency(selectedReport.totalServiceCharge)}</td>
                      <td className="px-4 py-3 text-right text-sm">{formatCurrency(selectedReport.totalTax)}</td>
                      <td className="px-4 py-3 text-right text-sm text-red-600">-{formatCurrency(selectedReport.tenantBreakdown.reduce((s, t) => s + t.commission, 0))}</td>
                      <td className="px-4 py-3 text-right text-sm text-emerald-700">{formatCurrency(selectedReport.tenantBreakdown.reduce((s, t) => s + t.netRevenue, 0))}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Order List */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText size={16} className="text-blue-500" />
                  <h3 className="font-semibold text-slate-800">Daftar Transaksi</h3>
                </div>
                <span className="text-xs text-slate-500">{selectedReport.orders.length} transaksi</span>
              </div>
              <div className="overflow-x-auto max-h-80 overflow-y-auto">
                <table className="w-full">
                  <thead className="sticky top-0 bg-slate-50">
                    <tr>
                      <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">No. Order</th>
                      <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Pelanggan</th>
                      <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Kasir</th>
                      <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Waktu</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {selectedReport.orders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50 text-sm">
                        <td className="px-4 py-2.5 font-mono text-xs text-blue-600">{order.orderNumber}</td>
                        <td className="px-4 py-2.5 text-slate-700">{order.customerName}</td>
                        <td className="px-4 py-2.5 text-slate-500 hidden md:table-cell">{order.cashierName}</td>
                        <td className="px-4 py-2.5 text-slate-500 hidden md:table-cell text-xs">{new Date(order.createdAt).toLocaleString('id-ID', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-800">{formatCurrency(order.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generate Modal */}
      {showGenerate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl animate-modal-in">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">Buat Laporan Baru</h3>
              <button onClick={() => setShowGenerate(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Bulan</label>
                <select value={genMonth} onChange={e => setGenMonth(parseInt(e.target.value))}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                  {MONTH_NAMES.map((name, i) => <option key={i} value={i + 1}>{name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Tahun</label>
                <select value={genYear} onChange={e => setGenYear(parseInt(e.target.value))}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-xs text-amber-700">
                  Laporan akan mencakup semua transaksi dengan status <strong>Paid</strong> pada periode {getMonthName(genMonth)} {genYear}.
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowGenerate(false)}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Batal</button>
                <button onClick={handleGenerate}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2">
                  <BarChart3 size={15} />Buat Laporan
                </button>
              </div>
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
              <h3 className="font-semibold text-slate-800 mb-1">Void Laporan</h3>
              <p className="text-sm text-slate-500 mb-4">
                Anda akan membatalkan laporan <strong>{getMonthName(showVoid.month)} {showVoid.year}</strong>
              </p>
              <textarea value={voidReason} onChange={e => setVoidReason(e.target.value)} rows={3}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none mb-4"
                placeholder="Alasan void laporan..." />
              <div className="flex gap-2">
                <button onClick={() => { setShowVoid(null); setVoidReason(''); }}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Batal</button>
                <button onClick={handleVoid} disabled={!voidReason.trim()}
                  className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50">Void</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
