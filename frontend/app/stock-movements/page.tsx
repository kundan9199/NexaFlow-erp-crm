'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/Layout/DashboardLayout';
import { api } from '../../lib/api';
import { StockMovement, Product, Pagination as PaginationType } from '../../types';
import { Pagination } from '../../components/UI/Pagination';
import { Modal } from '../../components/UI/Modal';
import { Plus, ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';
import { getStoredUser } from '../../lib/auth';

export default function StockMovementsPage() {
  const user = getStoredUser();
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [pagination, setPagination] = useState<PaginationType | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  // New stock movement modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [movementType, setMovementType] = useState<'IN' | 'OUT'>('IN');
  const [reason, setReason] = useState('Stock Replenishment');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMovements();
  }, [page]);

  const fetchMovements = async () => {
    try {
      setLoading(true);
      const res = await api.get('/stock/movements', { params: { page, limit: 10 } });
      if (res.data.success) {
        setMovements(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load stock movements', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = async () => {
    setIsModalOpen(true);
    setError(null);
    try {
      const res = await api.get('/products', { params: { limit: 100 } });
      if (res.data.success) {
        setProductsList(res.data.data);
        if (res.data.data.length > 0) {
          setSelectedProductId(res.data.data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch products list', err);
    }
  };

  const handleCreateMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || quantity <= 0) return;

    try {
      setSubmitting(true);
      setError(null);
      const payload = {
        productId: selectedProductId,
        quantity: Number(quantity),
        type: movementType,
        reason,
      };

      const res = await api.post('/stock/movements', payload);
      if (res.data.success) {
        setIsModalOpen(false);
        fetchMovements();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to record stock movement');
    } finally {
      setSubmitting(false);
    }
  };

  const canAddStock = user && (user.role === 'ADMIN' || user.role === 'WAREHOUSE');

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Stock Movements Audit Log</h1>
            <p className="text-sm text-slate-500 font-medium">Track all inbound (IN) and outbound (OUT) inventory adjustments</p>
          </div>
          {canAddStock && (
            <button
              onClick={handleOpenModal}
              className="inline-flex items-center justify-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-indigo-600/20 text-sm transition"
            >
              <Plus className="w-4 h-4 mr-2" />
              <span>Record Stock Movement</span>
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : movements.length === 0 ? (
            <div className="text-center py-12 text-slate-500 font-medium">No stock movements recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Product</th>
                    <th className="py-3.5 px-6">Movement Type</th>
                    <th className="py-3.5 px-6">Quantity</th>
                    <th className="py-3.5 px-6">Reason / Reference</th>
                    <th className="py-3.5 px-6">Recorded By</th>
                    <th className="py-3.5 px-6">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {movements.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50 transition">
                      <td className="py-4 px-6 font-bold text-slate-900">
                        {m.product?.name || 'Product'}
                        <span className="block text-xs font-mono text-slate-400">{m.product?.sku}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-extrabold ${
                            m.type === 'IN' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {m.type === 'IN' ? <ArrowDownLeft className="w-3.5 h-3.5 mr-1" /> : <ArrowUpRight className="w-3.5 h-3.5 mr-1" />}
                          Stock {m.type}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-black text-slate-900">{m.quantity} units</td>
                      <td className="py-4 px-6 text-xs text-slate-600">{m.reason}</td>
                      <td className="py-4 px-6 text-xs text-slate-600 font-semibold">{m.creator?.name || 'System'}</td>
                      <td className="py-4 px-6 text-xs text-slate-400">{new Date(m.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} />
        </div>

        {/* Create Movement Modal */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record Manual Stock Movement">
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-bold">
              {error}
            </div>
          )}
          <form onSubmit={handleCreateMovement} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Select Product *
              </label>
              <select
                required
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              >
                {productsList.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (SKU: {p.sku}) — Available: {p.currentStock} units
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Movement Type *
                </label>
                <select
                  value={movementType}
                  onChange={(e) => setMovementType(e.target.value as 'IN' | 'OUT')}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="IN">Stock IN (Receive)</option>
                  <option value="OUT">Stock OUT (Issue)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Quantity *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Reason / Note *
              </label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Supplier PO #9082 or Damage Writeoff"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl disabled:opacity-50"
              >
                {submitting ? 'Processing...' : 'Record Movement'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
