'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { DashboardLayout } from '../../../components/Layout/DashboardLayout';
import { api } from '../../../lib/api';
import { Challan } from '../../../types';
import { Badge } from '../../../components/UI/Badge';
import { ArrowLeft, CheckCircle2, AlertTriangle, Building, Calendar, User, FileText } from 'lucide-react';
import Link from 'next/link';
import { getStoredUser } from '../../../lib/auth';

export default function ChallanDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const user = getStoredUser();
  const [challan, setChallan] = useState<Challan | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchChallan();
  }, [id]);

  const fetchChallan = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/challans/${id}`);
      if (res.data.success) {
        setChallan(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load challan details', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmChallan = async () => {
    if (!challan) return;
    setConfirming(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await api.patch(`/challans/${id}/confirm`);
      if (res.data.success) {
        setSuccessMessage('Challan confirmed successfully! Inventory deducted inside PostgreSQL transaction.');
        fetchChallan();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to confirm challan due to insufficient stock.';
      setErrorMessage(msg);
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!challan) {
    return (
      <DashboardLayout>
        <div className="p-6 bg-rose-50 rounded-2xl text-rose-800 text-center font-bold">
          Sales Challan not found.
        </div>
      </DashboardLayout>
    );
  }

  const isSalesOrAdmin = user && (user.role === 'ADMIN' || user.role === 'SALES');
  const totalValuation = challan.items.reduce((sum, item) => sum + item.priceSnapshot * item.quantity, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <Link href="/challans" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">{challan.challanNumber}</h1>
                <Badge
                  variant={
                    challan.status === 'CONFIRMED'
                      ? 'success'
                      : challan.status === 'DRAFT'
                      ? 'warning'
                      : 'danger'
                  }
                  size="md"
                >
                  {challan.status}
                </Badge>
              </div>
              <p className="text-sm text-slate-500 font-medium">Issued on {new Date(challan.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Action Buttons */}
          {challan.status === 'DRAFT' && isSalesOrAdmin && (
            <button
              onClick={handleConfirmChallan}
              disabled={confirming}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-600/30 transition flex items-center justify-center disabled:opacity-50"
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              {confirming ? 'Confirming Stock Transaction...' : 'Confirm Challan & Deduct Stock'}
            </button>
          )}
        </div>

        {/* Feedback Banners */}
        {errorMessage && (
          <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl text-rose-900 text-sm font-semibold flex items-center shadow-xs">
            <AlertTriangle className="w-5 h-5 text-rose-600 mr-3 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-900 text-sm font-semibold flex items-center shadow-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 mr-3 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Challan Overview Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Customer</span>
            <p className="font-extrabold text-slate-900 text-lg">{challan.customer?.businessName}</p>
            <p className="text-xs text-slate-600 font-medium">{challan.customer?.name} | {challan.customer?.mobile}</p>
            <p className="text-xs text-slate-500">{challan.customer?.address}</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Creation Meta</span>
            <p className="font-bold text-slate-800 text-sm flex items-center">
              <User className="w-4 h-4 mr-1 text-slate-400" />
              Created By: {challan.creator?.name || 'System User'}
            </p>
            <p className="text-xs text-slate-500 flex items-center">
              <Calendar className="w-4 h-4 mr-1 text-slate-400" />
              Date: {new Date(challan.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2 text-right">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Quantity & Value</span>
            <p className="text-2xl font-black text-indigo-600">{challan.totalQuantity} Units</p>
            <p className="text-xl font-bold text-slate-900">₹{totalValuation.toFixed(2)}</p>
          </div>
        </div>

        {/* Line Item Snapshots Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold text-slate-900">Challan Line Item Snapshots</h3>
            <span className="text-xs text-slate-400 font-medium">Historical price & SKU snapshot preserved</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Item Snapshot Name</th>
                  <th className="py-3 px-4">SKU Snapshot</th>
                  <th className="py-3 px-4">Price Snapshot</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {challan.items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{item.productNameSnapshot}</td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500">{item.skuSnapshot}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">₹{item.priceSnapshot.toFixed(2)}</td>
                    <td className="py-3.5 px-4 font-extrabold text-indigo-600">{item.quantity} units</td>
                    <td className="py-3.5 px-4 text-right font-black text-slate-900">
                      ₹{(item.priceSnapshot * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
