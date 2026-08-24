import React, { useState, useEffect } from 'react';
import {
  Search,
  ArrowRight,
  MapPin,
  Package,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { UserAvatar } from '../../components/common/UserAvatar';
import { mockStorage } from '../../services/mockStorage';
import { mockOrderService } from '../../services/orderService';
import { CustomerProfile, Order } from '../../types';

interface AdminCustomersProps {
  onNavigate: (route: string) => void;
}

export const AdminCustomers: React.FC<AdminCustomersProps> = ({ onNavigate }) => {
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    const allUsers = mockStorage.getCustomers();
    setCustomers(allUsers);
    mockOrderService.getAllOrders().then(setOrders);
  }, []);

  const getCustomerOrdersCount = (customerId: string, profileCount?: number) => {
    const fromOrders = orders.filter((o) => o.customerId === customerId).length;
    return fromOrders > 0 ? fromOrders : (profileCount || 0);
  };

  const getCustomerTotalSpend = (customerId: string, ordersCount: number) => {
    const actualSpend = orders
      .filter((o) => o.customerId === customerId)
      .reduce((sum, o) => sum + (o.pricing?.totalAmount || 0), 0);
    return actualSpend > 0 ? actualSpend : (ordersCount * 185);
  };

  const filteredCustomers = customers.filter((c) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.defaultArea && c.defaultArea.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Accounts & Logistics Volume"
        subtitle={`Tracking ${customers.length} registered senders, enterprises, and retail accounts`}
        breadcrumbs={[
          { label: 'Operations Hub', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Customers', active: true },
        ]}
      />

      {/* Search Field */}
      <div className="flex items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Name, Email, Phone, Area..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white font-medium"
          />
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing <strong className="text-slate-900 font-mono">{filteredCustomers.length}</strong> accounts
        </div>
      </div>

      {/* Customer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.map((cust, idx) => {
          const count = getCustomerOrdersCount(cust.id, cust.ordersCount);
          const spend = getCustomerTotalSpend(cust.id, count);

          return (
            <div
              key={cust.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <UserAvatar
                    name={cust.name}
                    src={cust.avatar}
                    role="CUSTOMER"
                    size="lg"
                    indexHint={idx}
                    showStatusDot={true}
                    status={cust.status === 'ACTIVE' ? 'ONLINE' : 'OFFLINE'}
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-slate-900 truncate">{cust.name}</h4>
                    <div className="text-xs text-slate-500 truncate">{cust.email}</div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">{cust.phone}</div>
                  </div>
                </div>

                {cust.defaultAddress && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <p className="line-clamp-2 text-[11px]">
                      {cust.defaultAddress}, {cust.defaultArea} ({cust.defaultPincode})
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Total Bookings</div>
                    <div className="text-base font-black text-slate-900 font-mono mt-0.5">{count}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Logistics Spend</div>
                    <div className="text-base font-black text-indigo-600 font-mono mt-0.5">₹{spend.toLocaleString('en-IN')}</div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400 font-medium">Joined {cust.joinedDate || '2025'}</span>
                <button
                  onClick={() => onNavigate(`/admin/orders`)}
                  className="text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1 cursor-pointer text-xs"
                >
                  <span>View Shipments</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
