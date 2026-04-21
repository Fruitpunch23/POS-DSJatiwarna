import React, { useRef } from 'react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../utils/format';
import type { Order } from '../types';
import { X, Printer } from 'lucide-react';

interface Props {
  order: Order;
  onClose: () => void;
  isHotelReport?: boolean;
}

export const PrintReceipt: React.FC<Props> = ({ order, onClose, isHotelReport }) => {
  const { tenants } = useStore();
  const printRef = useRef<HTMLDivElement>(null);
  const tenant = tenants.find(t => t.id === order.tenantId);

  const paymentLabel: Record<string, string> = {
    cash: 'Tunai', card: 'Kartu Kredit/Debit', transfer: 'Transfer Bank', room_charge: 'Tagih ke Kamar'
  };

  const handlePrint = () => {
    const content = printRef.current?.innerHTML;
    if (!content) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Struk #${order.orderNumber}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Courier New', monospace; font-size: 12px; width: 80mm; margin: 0 auto; padding: 10px; }
            .center { text-align: center; }
            .bold { font-weight: bold; }
            .line { border-top: 1px dashed #000; margin: 6px 0; }
            .row { display: flex; justify-content: space-between; margin: 2px 0; }
            h1 { font-size: 16px; margin-bottom: 2px; }
            h2 { font-size: 13px; }
            .total-row { font-weight: bold; font-size: 14px; border-top: 2px solid #000; padding-top: 4px; margin-top: 4px; }
          </style>
        </head>
        <body>${content}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-modal-in">
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800">Struk Pembayaran</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-sm font-medium transition-colors"
            >
              <Printer size={14} />
              Print
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Receipt preview */}
        <div className="p-4 max-h-[70vh] overflow-y-auto">
          <div ref={printRef} className="font-mono text-xs bg-white p-4">
            <div className="center mb-3">
              <div className="bold text-base">🏨 HOTEL RESTAURANT</div>
              <div>HotelPOS Management System</div>
              <div>Jl. Hotel No. 1, Indonesia</div>
              <div>Tel: (021) 000-0000</div>
              {isHotelReport && <div className="bold mt-1">*** SALINAN HOTEL ***</div>}
              {tenant && <div>Tenant: {tenant.name}</div>}
            </div>

            <div className="line" />
            <div className="row"><span>No. Order</span><span className="bold">{order.orderNumber}</span></div>
            <div className="row"><span>Kasir</span><span>{order.cashierName}</span></div>
            <div className="row"><span>Pelanggan</span><span>{order.customerName}</span></div>
            <div className="row"><span>No. Meja</span><span>{order.tableNumber}</span></div>
            {order.roomNumber && <div className="row"><span>No. Kamar</span><span>{order.roomNumber}</span></div>}
            <div className="row">
              <span>Waktu</span>
              <span>{new Date(order.createdAt).toLocaleString('id-ID', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="line" />

            {/* Items */}
            {order.items.map((item, i) => (
              <div key={i} className="mb-1">
                <div>{item.menuItem.name}</div>
                <div className="row">
                  <span className="pl-2">{item.quantity} x {formatCurrency(item.menuItem.price)}</span>
                  <span>{formatCurrency(item.menuItem.price * item.quantity)}</span>
                </div>
                {item.notes && <div className="pl-2 text-xs opacity-60">* {item.notes}</div>}
              </div>
            ))}

            <div className="line" />
            <div className="row"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
            <div className="row"><span>Service Charge (10%)</span><span>{formatCurrency(order.serviceCharge)}</span></div>
            <div className="row"><span>Pajak Daerah (11%)</span><span>{formatCurrency(order.tax)}</span></div>
            <div className="line" />
            <div className="row total-row"><span>TOTAL</span><span>{formatCurrency(order.total)}</span></div>
            <div className="row"><span>Pembayaran</span><span>{paymentLabel[order.paymentMethod || ''] || order.paymentMethod}</span></div>

            {order.notes && (
              <>
                <div className="line" />
                <div>Catatan: {order.notes}</div>
              </>
            )}

            <div className="line" />
            <div className="center mt-2">
              <div>Terima kasih atas kunjungan Anda!</div>
              <div>Thank you for dining with us</div>
              <div className="mt-2 bold">*** {isHotelReport ? 'COPY HOTEL' : 'COPY CUSTOMER'} ***</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
