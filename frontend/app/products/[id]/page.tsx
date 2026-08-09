'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '../../../components/Layout/DashboardLayout';
import { api } from '../../../lib/api';
import { Product } from '../../../types';
import { Badge } from '../../../components/UI/Badge';
import { ArrowLeft, MapPin, AlertTriangle, ArrowDownLeft, ArrowUpRight, History } from 'lucide-react';
import Link from 'next/link';

export default function ProductDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/products/${id}`);
      if (res.data.success) {
        setProduct(res.data.data);
      }
    } catch (error) {
      console.error('Failed to load product details', error);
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

  if (!product) {
    return (
      <DashboardLayout>
        <div className="p-6 bg-rose-50 rounded-2xl text-rose-800 text-center font-bold">
          Product not found.
        </div>
      </DashboardLayout>
    );
  }

  const isLowStock = product.currentStock <= product.minimumStock;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/products" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{product.name}</h1>
              <p className="text-sm font-mono text-indigo-600 font-bold">SKU: {product.sku}</p>
            </div>
          </div>
          {isLowStock ? (
            <Badge variant="warning" size="md">
              <AlertTriangle className="w-3.5 h-3.5 mr-1" />
              Low Stock Warning
            </Badge>
          ) : (
            <Badge variant="success" size="md">In Stock</Badge>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">Product Specs & Pricing</h3>
            <div className="space-y-3 text-sm text-slate-700">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase block">Category</span>
                <span className="font-semibold text-slate-900">{product.category}</span>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase block">Unit Price</span>
                <span className="text-2xl font-extrabold text-slate-900">₹{product.unitPrice.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase block">Current Stock</span>
                <span className="text-xl font-bold text-indigo-600">{product.currentStock} units</span>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase block">Minimum Warning Threshold</span>
                <span className="font-semibold text-slate-700">{product.minimumStock} units</span>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase block">Warehouse Location</span>
                <span className="font-semibold text-slate-800 flex items-center mt-1">
                  <MapPin className="w-4 h-4 mr-1 text-slate-400" />
                  {product.warehouseLocation}
                </span>
              </div>
            </div>
          </div>

          {/* Stock Movement Log Card */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center">
              <History className="w-5 h-5 text-indigo-600 mr-2" />
              <span>Stock Movement Audit Trail</span>
            </h3>
            {!product.stockMovements || product.stockMovements.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No stock movements recorded for this product yet.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {product.stockMovements.map((sm) => (
                  <div key={sm.id} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${sm.type === 'IN' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {sm.type === 'IN' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="font-bold text-xs text-slate-900">{sm.reason}</p>
                        <p className="text-[11px] text-slate-500">By: {sm.creator?.name || 'System'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`font-extrabold text-xs ${sm.type === 'IN' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {sm.type === 'IN' ? `+${sm.quantity}` : `-${sm.quantity}`} units
                      </span>
                      <p className="text-[10px] text-slate-400">{new Date(sm.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
