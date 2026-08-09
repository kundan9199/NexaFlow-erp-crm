'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '../../components/Layout/DashboardLayout';
import { api } from '../../lib/api';
import { Product, Pagination as PaginationType } from '../../types';
import { Badge } from '../../components/UI/Badge';
import { Pagination } from '../../components/UI/Pagination';
import { Search, Plus, AlertTriangle, Package, Layers, MapPin } from 'lucide-react';
import { getStoredUser } from '../../lib/auth';

export default function ProductsPage() {
  const user = getStoredUser();
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationType | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchProducts();
  }, [search, lowStockOnly, page]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: 10 };
      if (search) params.search = search;
      if (lowStockOnly) params.lowStock = 'true';

      const res = await api.get('/products', { params });
      if (res.data.success) {
        setProducts(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (error) {
      console.error('Failed to load products', error);
    } finally {
      setLoading(false);
    }
  };

  const canManageProducts = user && (user.role === 'ADMIN' || user.role === 'WAREHOUSE');

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Products & Inventory Catalog</h1>
            <p className="text-sm text-slate-500 font-medium">Track warehouse stock levels, SKUs, and pricing</p>
          </div>
          {canManageProducts && (
            <Link
              href="/products/new"
              className="inline-flex items-center justify-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-indigo-600/20 text-sm transition"
            >
              <Plus className="w-4 h-4 mr-2" />
              <span>Add New Product</span>
            </Link>
          )}
        </div>

        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by product name, SKU, or category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center space-x-4 w-full md:w-auto">
            <label className="flex items-center space-x-2 text-xs font-bold text-slate-700 cursor-pointer bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => {
                  setLowStockOnly(e.target.checked);
                  setPage(1);
                }}
                className="rounded text-amber-600 focus:ring-amber-500 h-4 w-4"
              />
              <span className="flex items-center text-amber-800">
                <AlertTriangle className="w-3.5 h-3.5 mr-1 text-amber-600" />
                Low Stock Only
              </span>
            </label>
          </div>
        </div>

        {/* Product Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 text-slate-500 font-medium">No products found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Product & SKU</th>
                    <th className="py-3.5 px-6">Category</th>
                    <th className="py-3.5 px-6">Unit Price</th>
                    <th className="py-3.5 px-6">Current Stock</th>
                    <th className="py-3.5 px-6">Min Stock</th>
                    <th className="py-3.5 px-6">Location</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {products.map((p) => {
                    const isLowStock = p.currentStock <= p.minimumStock;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-4 px-6">
                          <Link href={`/products/${p.id}`} className="font-bold text-slate-900 hover:text-indigo-600 block">
                            {p.name}
                          </Link>
                          <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md mt-1 inline-block">
                            {p.sku}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-xs text-slate-600 font-semibold">{p.category}</td>
                        <td className="py-4 px-6 font-extrabold text-slate-900">₹{p.unitPrice.toFixed(2)}</td>
                        <td className="py-4 px-6">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                              isLowStock ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {isLowStock && <AlertTriangle className="w-3 h-3 mr-1 text-amber-600" />}
                            {p.currentStock} units
                          </span>
                        </td>
                        <td className="py-4 px-6 text-xs text-slate-500">{p.minimumStock} units</td>
                        <td className="py-4 px-6 text-xs text-slate-600 font-medium flex items-center mt-3">
                          <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                          {p.warehouseLocation}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Link
                            href={`/products/${p.id}`}
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg"
                          >
                            View Details
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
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
