'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Package,
  ArrowLeftRight,
  FileText,
  UserCheck,
  Building2,
  ChevronRight,
} from 'lucide-react';
import { getStoredUser, hasRole } from '../../lib/auth';
import { Role } from '../../types';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: Role[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
  },
  {
    label: 'Customers (CRM)',
    href: '/customers',
    icon: Users,
    roles: ['ADMIN', 'SALES', 'ACCOUNTS'],
  },
  {
    label: 'Products Catalog',
    href: '/products',
    icon: Package,
    roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
  },
  {
    label: 'Stock Movements',
    href: '/stock-movements',
    icon: ArrowLeftRight,
    roles: ['ADMIN', 'SALES', 'WAREHOUSE'],
  },
  {
    label: 'Sales Challans',
    href: '/challans',
    icon: FileText,
    roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
  },
  {
    label: 'User Management',
    href: '/users',
    icon: UserCheck,
    roles: ['ADMIN'],
  },
];

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const user = getStoredUser();

  const getRoleBadgeColor = (role?: Role) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'SALES':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'WAREHOUSE':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'ACCOUNTS':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col min-h-screen border-r border-slate-800 shrink-0">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center space-x-3">
        <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-600/30">
          <Building2 className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-white leading-tight">NexaFlow</h1>
          <p className="text-xs text-slate-400 font-medium">
            Mini Operations + CRM
            <br />
            Operations Portal
          </p>
        </div>
      </div>

      {/* Role Card Banner */}
      {user && (
        <div className="px-4 py-3 mx-4 my-4 bg-slate-800/80 rounded-xl border border-slate-700/60 flex items-center justify-between">
          <div className="truncate">
            <p className="text-xs text-slate-400">Logged in as</p>
            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
          </div>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getRoleBadgeColor(
              user.role
            )}`}
          >
            {user.role}
          </span>
        </div>
      )}

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Main Menu
        </div>
        {navItems.map((item) => {
          if (user && !item.roles.includes(user.role)) {
            return null;
          }

          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon
                  className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {isActive && <ChevronRight className="w-4 h-4 text-indigo-200" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800 text-center text-xs text-slate-500">
        Enterprise ERP v1.0.0
      </div>
    </aside>
  );
};
