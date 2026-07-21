'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '../utils/supabase';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'all'>('active');

  const KITCHEN_PIN = '1234';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === KITCHEN_PIN) {
      setIsAuthenticated(true);
      localStorage.setItem('tat_admin_auth', 'true');
    } else {
      alert('Invalid Kitchen PIN! Try 1234');
    }
  };

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    const authSaved = localStorage.getItem('tat_admin_auth');
    if (authSaved === 'true') {
      setIsAuthenticated(true);
    }

    fetchOrders();

    const channel = supabase
      .channel('admin-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setOrders((prev) => [payload.new, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setOrders((prev) =>
              prev.map((o) => (o.id === payload.new.id ? payload.new : o))
            );
          } else if (payload.eventType === 'DELETE') {
            setOrders((prev) => prev.filter((o) => o.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (error) {
      alert('Failed to update order status');
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'active') {
      return order.status !== 'Delivered' && order.status !== 'Cancelled';
    }
    if (activeTab === 'completed') {
      return order.status === 'Delivered';
    }
    return true;
  });

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 font-sans">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-sm w-full space-y-6 text-center shadow-2xl">
          <div className="w-16 h-16 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center mx-auto text-2xl border border-amber-500/30">
            👨‍🍳
          </div>
          <div>
            <h1 className="text-xl font-black tracking-wider uppercase">KITCHEN PORTAL</h1>
            <p className="text-slate-400 text-xs font-semibold mt-1">Enter PIN to manage incoming orders</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              maxLength={4}
              placeholder="Enter PIN (1234)"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full text-center tracking-[0.5rem] text-xl font-mono font-black bg-slate-950 border border-slate-800 text-amber-400 py-3 rounded-2xl outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-widest rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
            >
              ACCESS DASHBOARD
            </button>
          </form>

          <Link href="/" className="block text-xs font-bold text-slate-500 hover:text-white uppercase tracking-wider">
            ← Back to Menu
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-20 font-sans selection:bg-amber-500 selection:text-slate-950">
      <header className="bg-slate-900/90 border-b border-slate-800 py-4 px-4 sm:px-8 sticky top-0 z-30 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">👨‍🍳</span>
            <div>
              <h1 className="text-sm font-black text-white tracking-wider uppercase">
                TASTE & TREAT <span className="text-amber-400">• KITCHEN CONSOLE</span>
              </h1>
              <p className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                REALTIME SYNC ACTIVE
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/track"
              className="px-3 py-1.5 bg-slate-800 text-slate-300 text-xs font-black rounded-xl hover:text-white border border-slate-700"
            >
              TRACKER 🔍
            </Link>
            <button
              onClick={() => {
                localStorage.removeItem('tat_admin_auth');
                setIsAuthenticated(false);
              }}
              className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-black rounded-xl hover:bg-rose-500 hover:text-white transition-all"
            >
              EXIT
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex gap-2">
            {(['active', 'completed', 'all'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                  activeTab === tab
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {tab === 'active' ? '🔥 Active Kitchen' : tab === 'completed' ? '✓ Completed' : 'All Orders'}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono font-bold bg-slate-900 text-amber-400 px-3 py-1.5 rounded-xl border border-slate-800">
            Total: {filteredOrders.length} Orders
          </span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-xs font-bold animate-pulse">
            LOADING KITCHEN ORDERS...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-slate-900/40 rounded-3xl p-12 text-center border border-slate-800 max-w-md mx-auto my-8 space-y-2">
            <span className="text-4xl block">🛎️</span>
            <h3 className="text-base font-black text-white uppercase tracking-wider">No Orders Pending</h3>
            <p className="text-slate-500 text-xs font-semibold">New incoming customer orders will appear here automatically.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl relative overflow-hidden flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start border-b border-slate-800/80 pb-3">
                    <div>
                      <span className="text-[10px] font-mono font-black text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                        {order.id}
                      </span>
                      <h3 className="text-base font-black text-white mt-1">{order.customer_name}</h3>
                      <a href={`tel:${order.customer_phone}`} className="text-xs font-extrabold text-slate-400 hover:text-amber-400">
                        📞 {order.customer_phone}
                      </a>
                    </div>

                    <span
                      className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${
                        order.delivery_type === 'dine-in'
                          ? 'bg-emerald-500/10 border border-emerald-500/40 text-emerald-400'
                          : 'bg-orange-500/10 border border-orange-500/40 text-orange-400'
                      }`}
                    >
                      {order.delivery_type === 'dine-in' ? 'Dine-In' : 'Delivery'}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs font-extrabold space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest">
                      {order.delivery_type === 'dine-in' ? 'TABLE / SEAT' : 'DELIVERY ADDRESS'}
                    </span>
                    <p className="text-amber-300 truncate">{order.address_table}</p>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ORDER ITEMS</span>
                    <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                      {order.items?.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between text-xs font-bold text-slate-300">
                          <span>{item.quantity || 1}x {item.name}</span>
                          <span className="text-slate-500">₹{(item.price || 0) * (item.quantity || 1)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-3 space-y-3">
                  <div className="flex justify-between items-center text-xs font-extrabold">
                    <span className="text-slate-400">Total Amount ({order.payment_method})</span>
                    <span className="text-amber-400 text-sm font-black">₹{order.total_amount}</span>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">UPDATE STATUS</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['Preparing in Kitchen', 'Ready', 'Delivered'].map((st) => (
                        <button
                          key={st}
                          onClick={() => updateOrderStatus(order.id, st)}
                          className={`py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all ${
                            order.status === st
                              ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {st === 'Preparing in Kitchen' ? 'PREPARING' : st.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}