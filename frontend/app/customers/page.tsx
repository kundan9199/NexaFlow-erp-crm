'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '../../components/Layout/DashboardLayout';
import { api } from '../../lib/api';
import { Customer, Pagination as PaginationType, CustomerStatus } from '../../types';
import { Badge } from '../../components/UI/Badge';
import { Pagination } from '../../components/UI/Pagination';
import { Modal } from '../../components/UI/Modal';
import { Search, Plus, Phone, Mail, Building, Calendar, StickyNote } from 'lucide-react';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<PaginationType | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('');
  const [page, setPage] = useState(1);

  // Follow-up modal state
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [noteText, setNoteText] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, [search, status, page]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: 8 };
      if (search) params.search = search;
      if (status) params.status = status;

      const res = await api.get('/customers', { params });
      if (res.data.success) {
        setCustomers(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (error) {
      console.error('Failed to load customers', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNoteModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setNoteText('');
    setFollowUpDate(customer.followUpDate ? new Date(customer.followUpDate).toISOString().split('T')[0] : '');
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !noteText) return;

    try {
      setSubmittingNote(true);
      await api.post(`/customers/${selectedCustomer.id}/follow-up`, {
        note: noteText,
        followUpDate: followUpDate || null,
      });
      setSelectedCustomer(null);
      fetchCustomers();
    } catch (error) {
      console.error('Failed to add note', error);
    } finally {
      setSubmittingNote(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Customer CRM</h1>
            <p className="text-sm text-slate-500 font-medium">Manage wholesale customers, leads, and follow-ups</p>
          </div>
          <Link
            href="/customers/new"
            className="inline-flex items-center justify-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-indigo-600/20 text-sm transition"
          >
            <Plus className="w-4 h-4 mr-2" />
            <span>Add New Customer</span>
          </Link>
        </div>

        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by name, mobile, business..."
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
              <option value="LEAD">LEAD</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>
        </div>

        {/* Customer Cards Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-500 font-medium">No customers found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {customers.map((cust) => (
              <div key={cust.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <Link href={`/customers/${cust.id}`} className="font-bold text-slate-900 text-lg hover:text-indigo-600 transition">
                        {cust.name}
                      </Link>
                      <p className="text-xs font-semibold text-slate-500 flex items-center mt-1">
                        <Building className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        {cust.businessName}
                      </p>
                    </div>
                    <Badge variant={cust.status === 'ACTIVE' ? 'success' : cust.status === 'LEAD' ? 'warning' : 'danger'}>
                      {cust.status}
                    </Badge>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                    <p className="flex items-center">
                      <Phone className="w-3.5 h-3.5 mr-2 text-slate-400" />
                      <span>{cust.mobile}</span>
                    </p>
                    <p className="flex items-center">
                      <Mail className="w-3.5 h-3.5 mr-2 text-slate-400" />
                      <span>{cust.email}</span>
                    </p>
                    {cust.followUpDate && (
                      <p className="flex items-center text-indigo-600 font-semibold">
                        <Calendar className="w-3.5 h-3.5 mr-2 text-indigo-500" />
                        <span>Follow-up: {new Date(cust.followUpDate).toLocaleDateString()}</span>
                      </p>
                    )}
                    {cust.notes && (
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] text-slate-600 mt-2 max-h-20 overflow-y-auto">
                        <span className="font-bold text-slate-700 block mb-1">CRM Notes:</span>
                        {cust.notes}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{cust.customerType}</span>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleOpenNoteModal(cust)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition flex items-center"
                    >
                      <StickyNote className="w-3 h-3 mr-1" />
                      Add Note
                    </button>
                    <Link
                      href={`/customers/${cust.id}`}
                      className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold text-xs rounded-lg transition"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} />

        {/* Follow-up Note Modal */}
        <Modal
          isOpen={!!selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
          title={`CRM Follow-Up: ${selectedCustomer?.name}`}
        >
          <form onSubmit={handleAddNote} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Follow-Up Note
              </label>
              <textarea
                required
                rows={4}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Enter discussion summary, follow-up outcome, or client feedback..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Next Follow-Up Date (Optional)
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingNote}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl disabled:opacity-50"
              >
                {submittingNote ? 'Saving...' : 'Save Follow-Up'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
