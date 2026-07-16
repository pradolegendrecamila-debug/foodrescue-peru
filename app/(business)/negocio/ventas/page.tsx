'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Download, Calendar } from 'lucide-react';
import { db, Order, Pack } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { formatCurrency } from '@/lib/business-rules';
import { track } from '@/lib/analytics';

export default function BusinessVentasPage() {
  const currentUser = useAppStore(state => state.currentUser);

  const [orders, setOrders] = useState<Order[]>([]);
  const [packs, setPacks] = useState<Pack[]>([]);
  const [dateFilter, setDateFilter] = useState<'Todos' | 'Hoy' | 'Mes'>('Todos');

  useEffect(() => {
    if (!currentUser) return;
    const biz = db.businesses.getByUserId(currentUser.id);
    if (!biz) return;

    const allOrders = db.orders.getByBusiness(biz.id);
    
    // Sort descending by date
    allOrders.sort((a, b) => new Date(b.creado_en).getTime() - new Date(a.creado_en).getTime());

    setOrders(allOrders);
    setPacks(db.packs.getAll());
  }, [currentUser]);

  // Filter orders based on date selection
  const getFilteredOrders = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const thisMonthStr = new Date().toISOString().slice(0, 7); // YYYY-MM

    return orders.filter(o => {
      if (dateFilter === 'Hoy') {
        return o.creado_en.startsWith(todayStr);
      } else if (dateFilter === 'Mes') {
        return o.creado_en.startsWith(thisMonthStr);
      }
      return true;
    });
  };

  const filteredOrders = getFilteredOrders();

  // Aggregate totals
  const totalGross = filteredOrders.reduce((sum, o) => sum + o.subtotal, 0);
  const totalCommission = filteredOrders.reduce((sum, o) => sum + o.comision_plataforma, 0);
  const totalNet = filteredOrders.reduce((sum, o) => sum + o.neto_negocio, 0);

  // CSV Exporter helper
  const handleDownloadCSV = () => {
    if (filteredOrders.length === 0) {
      alert('No hay ventas para exportar.');
      return;
    }

    track('csv_downloaded', { count: filteredOrders.length, filter: dateFilter });

    const csvRows = [
      ['ID Pedido', 'Fecha', 'Pack', 'Cantidad', 'Bruto (S/)', 'Comisión (S/)', 'Neto (S/)', 'Estado']
    ];

    filteredOrders.forEach(o => {
      const pack = packs.find(p => p.id === o.pack_id);
      csvRows.push([
        o.id,
        new Date(o.creado_en).toLocaleDateString('es-PE'),
        pack ? pack.nombre : 'Pack Sorpresa',
        o.cantidad.toString(),
        o.subtotal.toFixed(2),
        o.comision_plataforma.toFixed(2),
        o.neto_negocio.toFixed(2),
        o.estado
      ]);
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' 
      + csvRows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(',')).join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ventas_${dateFilter.toLowerCase()}_foodrescue.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main className="flex-1 p-5 space-y-6 select-none">
      
      {/* Date Filters Segmented bar */}
      <div className="flex bg-fr-kraft/40 rounded-xl p-1">
        {['Todos', 'Hoy', 'Mes'].map((f) => (
          <button
            key={f}
            onClick={() => setDateFilter(f as any)}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-fr cursor-pointer ${
              dateFilter === f 
                ? 'bg-fr-blanco text-fr-verde shadow-sm' 
                : 'text-fr-gris hover:text-fr-carbon'
            }`}
          >
            {f === 'Todos' ? 'Todas las ventas' : f === 'Hoy' ? 'Hoy' : 'Este mes'}
          </button>
        ))}
      </div>

      {/* Aggregate Earnings Summary */}
      <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider">Resumen de ingresos ({dateFilter})</h3>
        
        <div className="grid grid-cols-3 gap-2 text-center border-b border-fr-kraft/40 pb-3">
          <div>
            <span className="text-xs font-semibold text-fr-gris block">Total Bruto</span>
            <span className="font-util text-sm font-bold text-fr-carbon">{formatCurrency(totalGross)}</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-fr-gris block">Comisión (20%)</span>
            <span className="font-util text-sm font-bold text-fr-rojo">-{formatCurrency(totalCommission)}</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-fr-gris block">Neto a Recibir</span>
            <span className="font-util text-sm font-bold text-fr-verde">{formatCurrency(totalNet)}</span>
          </div>
        </div>

        <button
          onClick={handleDownloadCSV}
          className="w-full bg-transparent hover:bg-fr-crema border-1.5 border-fr-verde text-fr-verde font-semibold rounded-xl h-11 transition-fr flex items-center justify-center gap-2 cursor-pointer text-xs"
        >
          <Download className="w-4 h-4" />
          <span>Descargar reporte CSV</span>
        </button>
      </div>

      {/* Sales Table list */}
      <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm overflow-x-auto">
        <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider mb-3">Detalle de transacciones</h3>
        
        {filteredOrders.length > 0 ? (
          <table className="w-full text-xs text-left text-fr-carbon">
            <thead>
              <tr className="text-fr-gris border-b border-fr-kraft/40 pb-2">
                <th className="py-2 font-bold uppercase tracking-wider">Fecha</th>
                <th className="py-2 font-bold uppercase tracking-wider">Pack</th>
                <th className="py-2 font-bold uppercase tracking-wider">Cantidad</th>
                <th className="py-2 font-bold uppercase tracking-wider text-right">Neto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fr-kraft/20">
              {filteredOrders.map((ord) => {
                const pack = packs.find(p => p.id === ord.pack_id);
                return (
                  <tr key={ord.id} className="hover:bg-fr-crema/20">
                    <td className="py-2.5 font-util">{new Date(ord.creado_en).toLocaleDateString('es-PE')}</td>
                    <td className="py-2.5 font-medium truncate max-w-[120px]">{pack ? pack.nombre : 'Pack Rescate'}</td>
                    <td className="py-2.5 text-center font-util">{ord.cantidad}</td>
                    <td className="py-2.5 text-right font-util font-bold text-fr-verde">{formatCurrency(ord.neto_negocio)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12 text-fr-gris text-xs italic">
            No se encontraron ventas para este período.
          </div>
        )}
      </div>
    </main>
  );
}
