'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Users, CreditCard, LayoutDashboard, Settings, LogOut } from 'lucide-react';
import { logout } from '@/lib/auth';

export function Sidebar() {
  const pathname = usePathname();

  const routes = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      href: '/',
      color: 'text-gray-500',
    },
    {
      label: 'Customers',
      icon: Users,
      href: '/customers',
      color: 'text-gray-500',
    },
    {
      label: 'Loans',
      icon: CreditCard,
      href: '/loans',
      color: 'text-gray-500',
    },
    {
      label: 'Settings',
      icon: Settings,
      href: '/settings',
      color: 'text-gray-500',
    },
  ];

  return (
    <div className="space-y-4 py-4 flex flex-col h-full northspex-sidebar text-slate-800 bg-white">
      <div className="px-3 py-2 flex-1">
        <Link href="/" className="flex items-center pl-3 mb-10">
          <div className="mr-2 p-1 bg-black rounded-lg">
             <div className="h-5 w-5 bg-white rounded-sm" /> 
          </div>
          <h1 className="text-xl font-bold tracking-tight text-black">
            Northspex<span className="text-gray-400 font-normal">Loans</span>
          </h1>
        </Link>
        <div className="space-y-1">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                'text-sm group flex p-3 w-full justify-start font-medium cursor-pointer rounded-lg transition-all duration-200',
                pathname === route.href 
                  ? 'text-white bg-black shadow-lg shadow-black/20' 
                  : 'text-slate-500 hover:text-black hover:bg-slate-100'
              )}
            >
              <div className="flex items-center flex-1">
                <route.icon className={cn('h-5 w-5 mr-3', pathname === route.href ? 'text-white' : route.color)} />
                {route.label}
              </div>
            </Link>
          ))}
        </div>
      </div>
      
      {/* Logout Button */}
      <div className="px-3 py-2 border-t border-slate-100">
        <button
          onClick={logout}
          className="text-sm group flex p-3 w-full justify-start font-medium cursor-pointer rounded-lg transition-all duration-200 text-slate-500 hover:text-red-600 hover:bg-red-50"
        >
          <div className="flex items-center flex-1">
            <LogOut className="h-5 w-5 mr-3" />
            Logout
          </div>
        </button>
      </div>
    </div>
  );
}
