'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '../../../components/Layout/DashboardLayout';
import { api } from '../../../lib/api';
import { Customer, Product } from '../../../types';
import { ArrowLeft, Plus, Trash2, Save, FileText, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface LineItem {
  productId: string;
  quantity: number;
}

export default function NewChallanPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [items, setItems] = useState<LineItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoadingData(true);
      const [custRes, prodRes] = await Promise.all([
        api.get('/customers', { params: { limit: 100 } }),
        api.get('/products', { params: { limit: 100 } }),
      ]);

      if (custRes.data.success) {
        setCustomers(custRes.data.data);
        if (custRes.data.data.length > 0) {
          setSelectedCustomerId(custRes.data.data[0].id);
        }
      }

      if (prodRes.data.success) {
        setProducts(prodRes.data.data);
        if (prodRes.data.data.length > 0) {
          setItems([{ productId: prodRes.data.data[0].id, quantity: 1 }]);
        }
      }
    } catch (err) {
      console.error('Failed to load customers or products', err);
    } finally {
      setLoadingData(false);
    }
  };

  const productMap = new Map(products.map((p) => [p.id, p]));

  const handleAddItemRow = () => {
    if (products.length === 0) return;
    setItems([...items, { productId: products[0].id, quantity: 1 }]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof LineItem, value: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  // Calculations
  const totalQuantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const totalEstimatedValuation = items.reduce((sum, item) => {
    const prod = productMap.get(item.productId);
    return sum + (prod ? prod.unitPrice * (Number(item.quantity) || 0) : 0);
  }, 0);

  const handleSubmitDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) {
      setError('Please select a customer.');
      return;
    }

    if (items.length === 0) {
      setError('At least one product line item is required.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const payload = {
        customerId: selectedCustomerId,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: Number(i.quantity),
        })),
      };

      const res = await api.post('/challans', payload);
      if (res.data.success) {
        router.push(`/challans/${res.data.data.id}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save sales challan draft');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/challans" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create Sales Challan (Draft)</h1>
            <p className="text-sm text-slate-500">Prepare wholesale delivery challan with item price snapshots</p>
          </div>
        </div>

        <form onSubmit={handleSubmitDraft} className="space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-center">
              <AlertCircle className="w-5 h-5 mr-2 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Customer Selection Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">1. Customer Details</h3>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Select Customer *
              </label>
              <select
                required
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.businessName} ({c.name}) — {c.customerType} | {c.mobile}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Line Items Table Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">2. Products & Quantities</h3>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold text-xs rounded-lg transition flex items-center"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Product Line
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 min-w-[220px]">Product</th>
                    <th className="py-3 px-4">SKU</th>
                    <th className="py-3 px-4">Unit Price</th>
                    <th className="py-3 px-4">Available Stock</th>
                    <th className="py-3 px-4 w-32">Quantity</th>
                    <th className="py-3 px-4 text-right">Line Total</th>
                    <th className="py-3 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {items.map((item, idx) => {
                    const selectedProd = productMap.get(item.productId);
                    const lineValuation = selectedProd ? selectedProd.unitPrice * (Number(item.quantity) || 0) : 0;
                    const isLow = selectedProd ? selectedProd.currentStock < item.quantity : false;

                    return (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <select
                            value={item.productId}
                            onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                          >
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-600">{selectedProd?.sku}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">₹{selectedProd?.unitPrice.toFixed(2)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                              isLow ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {selectedProd?.currentStock || 0} units
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            min="1"
                            required
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-indigo-500"
                          />
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-slate-900">₹{lineValuation.toFixed(2)}</td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItemRow(idx)}
                            disabled={items.length <= 1}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition disabled:opacity-30"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Total Summary */}
            <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase">Total Line Quantity</p>
                <p className="text-2xl font-extrabold text-indigo-600">{totalQuantity} Units</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 font-semibold uppercase">Estimated Challan Value</p>
                <p className="text-2xl font-black text-slate-900">₹{totalEstimatedValuation.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Link
              href="/challans"
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-md shadow-indigo-600/20 transition flex items-center disabled:opacity-50"
            >
              <Save className="w-4 h-4 mr-2" />
              {submitting ? 'Saving Draft...' : 'Save Challan Draft'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
