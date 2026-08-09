'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '../../components/Layout/DashboardLayout';
import { api } from '../../lib/api';
import { Challan, Pagination as PaginationType, ChallanStatus } from '../../types';
import { Badge } from '../../components/UI/Badge';
import { Pagination } from '../../components/UI/Pagination';
import { Search, Plus, FileText, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { getStoredUser } from '../../lib/auth';

export default function ChallansPage() {
  const user = getStoredUser();
  const [challans, setChallans] = useState<Challan[]>([]);
  const [pagination, setPagination] = useState<PaginationType | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchChallans();
  }, [search, status, page]);

  const fetchChallans = async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: 10 };
      if (search) params.search = search;
      if (status) params.status = status;

      const res = await api.get('/challans', { params });
      if (res.data.success) {
        setChallans(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load sales challans', err);
    } finally {
      setLoading(false);
    }
  };

  const canCreateChallan = user && (user.role === 'ADMIN' || user.role === 'SALES');

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sales Challans</h1>
            <p className="text-sm text-slate-500 font-medium">Issue and manage delivery challans and inventory deductions</p>
          </div>
          {canCreateChallan && (
            <Link
              href="/challans/new"
              className="inline-flex items-center justify-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-indigo-600/20 text-sm transition"
            >
              <Plus className="w-4 h-4 mr-2" />
              <span>Create New Challan</span>
            </Link>
          )}
        </div>

        {/* Search & Status Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by challan # or customer..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">DRAFT</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : challans.length === 0 ? (
            <div className="text-center py-12 text-slate-500 font-medium">No sales challans found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Challan #</th>
                    <th className="py-3.5 px-6">Customer</th>
                    <th className="py-3.5 px-6">Items Count</th>
                    <th className="py-3.5 px-6">Total Quantity</th>
                    <th className="py-3.5 px-6">Created By</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {challans.map((ch) => (
                    <tr key={ch.id} className="hover:bg-slate-50 transition">
                      <td className="py-4 px-6 font-extrabold text-indigo-600">
                        <Link href={`/challans/${ch.id}`}>{ch.challanNumber}</Link>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-900">
                        {ch.customer?.businessName || ch.customer?.name}
                        <span className="block text-xs font-normal text-slate-400">{ch.customer?.name}</span>
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-600 font-medium">{ch.items?.length || 0} line items</td>
                      <td className="py-4 px-6 font-black text-slate-900">{ch.totalQuantity} units</td>
                      <td className="py-4 px-6 text-xs text-slate-500">{ch.creator?.name || 'User'}</td>
                      <td className="py-4 px-6">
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
                      <td className="py-4 px-6 text-right">
                        <Link
                          href={`/challans/${ch.id}`}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} />
        </div>
      </div>
    </DashboardLayout>
  );
}
