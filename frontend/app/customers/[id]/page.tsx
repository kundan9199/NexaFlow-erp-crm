'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '../../../components/Layout/DashboardLayout';
import { api } from '../../../lib/api';
import { Customer } from '../../../types';
import { Badge } from '../../../components/UI/Badge';
import { ArrowLeft, Building, Phone, Mail, FileText, Calendar, StickyNote } from 'lucide-react';
import Link from 'next/link';

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/customers/${id}`);
      if (res.data.success) {
        setCustomer(res.data.data);
      }
    } catch (error) {
      console.error('Failed to load customer details', error);
    } finally {
      setLoading(false);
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

  if (!customer) {
    return (
      <DashboardLayout>
        <div className="p-6 bg-rose-50 rounded-2xl text-rose-800 text-center font-bold">
          Customer not found.
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/customers" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{customer.name}</h1>
              <p className="text-sm text-slate-500 font-medium flex items-center mt-0.5">
                <Building className="w-4 h-4 mr-1 text-slate-400" />
                {customer.businessName}
              </p>
            </div>
          </div>
          <Badge variant={customer.status === 'ACTIVE' ? 'success' : customer.status === 'LEAD' ? 'warning' : 'danger'} size="md">
            {customer.status}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">Contact & Business Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">Customer Type</span>
                  <span className="font-semibold">{customer.customerType}</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">GST Number</span>
                  <span className="font-semibold">{customer.gstNumber || 'N/A (Unregistered)'}</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">Phone / Mobile</span>
                  <span className="font-semibold flex items-center mt-1">
                    <Phone className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    {customer.mobile}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">Email Address</span>
                  <span className="font-semibold flex items-center mt-1">
                    <Mail className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    {customer.email}
                  </span>
                </div>
                <div className="md:col-span-2">
                  <span className="text-xs font-bold text-slate-400 uppercase block">Business Address</span>
                  <p className="font-medium text-slate-800 mt-1">{customer.address}</p>
                </div>
              </div>
            </div>

            {/* Past Sales Challans */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                Sales Challans History
              </h3>
              {!customer.challans || customer.challans.length === 0 ? (
                <p className="text-sm text-slate-500 italic">No sales challans recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase">
                        <th className="pb-2">Challan #</th>
                        <th className="pb-2">Items</th>
                        <th className="pb-2">Total Quantity</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {customer.challans.map((ch) => (
                        <tr key={ch.id} className="hover:bg-slate-50">
                          <td className="py-3 font-bold text-indigo-600">
                            <Link href={`/challans/${ch.id}`}>{ch.challanNumber}</Link>
                          </td>
                          <td className="py-3 text-slate-700">{ch.items?.length || 0} line items</td>
                          <td className="py-3 font-semibold">{ch.totalQuantity} units</td>
                          <td className="py-3">
                            <Badge variant={ch.status === 'CONFIRMED' ? 'success' : ch.status === 'DRAFT' ? 'warning' : 'danger'}>
                              {ch.status}
                            </Badge>
                          </td>
                          <td className="py-3 text-slate-500">{new Date(ch.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* CRM Sidebar Notes & Dates */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center">
                <Calendar className="w-5 h-5 text-indigo-600 mr-2" />
                <span>CRM Follow-up</span>
              </h3>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase block">Next Scheduled Date</span>
                <p className="text-sm font-extrabold text-indigo-600 mt-1">
                  {customer.followUpDate ? new Date(customer.followUpDate).toLocaleDateString() : 'None Scheduled'}
                </p>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-400 uppercase block mb-1">CRM Discussion Log</span>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-wrap max-h-80 overflow-y-auto leading-relaxed">
                  {customer.notes || 'No CRM notes recorded yet.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
