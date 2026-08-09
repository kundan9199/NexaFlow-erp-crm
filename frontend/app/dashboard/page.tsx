'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '../../components/Layout/DashboardLayout';
import { api } from '../../lib/api';
import { DashboardData } from '../../types';
import { Badge } from '../../components/UI/Badge';
import {
  Users,
  Package,
  AlertTriangle,
  FileClock,
  FileCheck2,
  ArrowRight,
  TrendingDown,
  Calendar,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/stats');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout>
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800">
          <p className="font-semibold">{error || 'Unable to fetch dashboard statistics.'}</p>
          <button
            onClick={fetchDashboardStats}
            className="mt-3 px-4 py-2 bg-rose-600 text-white font-medium rounded-lg text-sm"
          >
            Retry
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const { stats, lowStockProducts, recentChallans, recentStockMovements, upcomingFollowUps } = data;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Executive Dashboard</h1>
            <p className="text-sm text-slate-500 font-medium">Real-time enterprise operations & inventory status</p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              href="/challans/new"
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-indigo-600/20 text-sm transition"
            >
              + Create Sales Challan
            </Link>
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Customers</span>
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-slate-900">{stats.totalCustomers}</p>
              <Link href="/customers" className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center">
                <span>View CRM</span>
                <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Products</span>
              <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                <Package className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-slate-900">{stats.totalProducts}</p>
              <Link href="/products" className="mt-2 text-xs font-semibold text-purple-600 hover:text-purple-700 flex items-center">
                <span>View Catalog</span>
                <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </div>
          </div>

          <div className={`p-5 rounded-2xl border shadow-sm flex flex-col justify-between ${
            stats.lowStockCount > 0 ? 'bg-amber-50/60 border-amber-200' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between text-amber-700">
              <span className="text-xs font-semibold uppercase tracking-wider">Low Stock Items</span>
              <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-amber-900">{stats.lowStockCount}</p>
              <Link href="/products?lowStock=true" className="mt-2 text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center">
                <span>Inspect Inventory</span>
                <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Draft Challans</span>
              <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
                <FileClock className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-slate-900">{stats.draftChallansCount}</p>
              <Link href="/challans?status=DRAFT" className="mt-2 text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center">
                <span>View Drafts</span>
                <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Confirmed</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <FileCheck2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-slate-900">{stats.confirmedChallansCount}</p>
              <Link href="/challans?status=CONFIRMED" className="mt-2 text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center">
                <span>View Confirmed</span>
                <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </div>
          </div>
        </div>

        {/* Low Stock Alert Section */}
        {lowStockProducts.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-300/80 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 text-amber-900">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-lg">Low Stock Warning (Action Required)</h3>
              </div>
              <Link href="/products?lowStock=true" className="text-xs font-bold text-amber-800 hover:underline">
                View All Low Stock
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {lowStockProducts.map((product) => (
                <div key={product.id} className="bg-white p-4 rounded-xl border border-amber-200 shadow-xs flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900 text-sm truncate">{product.name}</p>
                    <p className="text-xs text-slate-500">SKU: {product.sku} | Loc: {product.warehouseLocation}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2.5 py-1 bg-rose-100 text-rose-800 font-extrabold text-xs rounded-lg">
                      {product.currentStock} / {product.minimumStock} min
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Two-Column Grid: Recent Challans & Recent Movements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Challans */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-lg text-slate-900">Recent Sales Challans</h3>
                <Link href="/challans" className="text-xs font-semibold text-indigo-600 hover:underline">
                  View All
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase">
                      <th className="pb-3">Challan #</th>
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Total Qty</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {recentChallans.map((ch) => (
                      <tr key={ch.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 font-bold text-indigo-600">
                          <Link href={`/challans/${ch.id}`}>{ch.challanNumber}</Link>
                        </td>
                        <td className="py-3 text-slate-800">{ch.customer?.businessName || ch.customer?.name}</td>
                        <td className="py-3 font-semibold text-slate-900">{ch.totalQuantity} units</td>
                        <td className="py-3">
                          <Badge
                            variant={
                              ch.status === 'CONFIRMED'
                                ? 'success'
                                : ch.status === 'DRAFT'
                                ? 'warning'
                                : 'danger'
                            }
                          >
                            {ch.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Recent Stock Movements */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-lg text-slate-900">Recent Stock Movements</h3>
                <Link href="/stock-movements" className="text-xs font-semibold text-indigo-600 hover:underline">
                  View Log
                </Link>
              </div>
              <div className="space-y-3">
                {recentStockMovements.map((sm) => (
                  <div key={sm.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`p-2 rounded-lg ${
                          sm.type === 'IN' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {sm.type === 'IN' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="font-semibold text-xs text-slate-900">{sm.product?.name}</p>
                        <p className="text-[10px] text-slate-500">{sm.reason}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`font-bold text-xs ${sm.type === 'IN' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {sm.type === 'IN' ? `+${sm.quantity}` : `-${sm.quantity}`} units
                      </span>
                      <p className="text-[10px] text-slate-400">{new Date(sm.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Customer Follow-ups */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-lg text-slate-900">Upcoming Customer Follow-ups (CRM)</h3>
            </div>
            <Link href="/customers" className="text-xs font-semibold text-indigo-600 hover:underline">
              Manage CRM
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {upcomingFollowUps.map((customer) => (
              <div key={customer.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{customer.name}</h4>
                    <p className="text-xs text-slate-500 font-medium">{customer.businessName}</p>
                  </div>
                  <Badge variant={customer.status === 'LEAD' ? 'info' : 'success'}>{customer.status}</Badge>
                </div>
                <div className="mt-3 text-xs text-slate-600 space-y-1">
                  <p><span className="font-medium text-slate-500">Mobile:</span> {customer.mobile}</p>
                  <p>
                    <span className="font-medium text-slate-500">Follow-up Date:</span>{' '}
                    <span className="font-bold text-indigo-600">
                      {customer.followUpDate ? new Date(customer.followUpDate).toLocaleDateString() : 'N/A'}
                    </span>
                  </p>
                  {customer.notes && (
                    <p className="text-[11px] text-slate-500 italic truncate bg-white p-2 rounded-lg border border-slate-100 mt-2">
                      "{customer.notes}"
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
