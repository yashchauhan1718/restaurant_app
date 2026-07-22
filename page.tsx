'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import DishItem from './components/DishItem';
import { supabase } from './utils/supabase';

export default function Home() {
  const [dishes, setDishes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegFilter, setVegFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [cartCount, setCartCount] = useState(0);

  const syncCartCount = () => {
    const saved = localStorage.getItem('tat_cart');
    if (saved) {
      try {
        const cart = JSON.parse(saved);
        const total = cart.reduce((acc: number, item: any) => acc + (item.quantity || 1), 0);
        setCartCount(total);
      } catch (e) {
        setCartCount(0);
      }
    } else {
      setCartCount(0);
    }
  };

  useEffect(() => {
    async function fetchDishes() {
      const { data, error } = await supabase.from('dishes').select('*');
      if (!error && data) {
        setDishes(data);
      } else {
        console.error('Error fetching dishes:', error);
      }
      setLoading(false);
    }

    fetchDishes();
    syncCartCount();

    window.addEventListener('cart-updated', syncCartCount);

    const channel = supabase
      .channel('realtime-dishes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'dishes' },
        (payload) => {
          if (payload.eventType === 'UPDATE') {
            setDishes((prev) =>
              prev.map((dish) => (dish.id === payload.new.id ? payload.new : dish))
            );
          } else if (payload.eventType === 'INSERT') {
            setDishes((prev) => [...prev, payload.new]);
          } else if (payload.eventType === 'DELETE') {
            setDishes((prev) => prev.filter((dish) => dish.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener('cart-updated', syncCartCount);
      supabase.removeChannel(channel);
    };
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(dishes.map((d) => d.category).filter(Boolean));
    return ['All', ...Array.from(cats)];
  }, [dishes]);

  const filteredDishes = useMemo(() => {
    return dishes.filter((dish) => {
      const matchesSearch = dish.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            dish.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || dish.category === selectedCategory;
      
      const isVeg = dish.is_veg ?? dish.veg ?? true;
      const matchesVeg = vegFilter === 'all' || 
                         (vegFilter === 'veg' && isVeg) || 
                         (vegFilter === 'non-veg' && !isVeg);

      return matchesSearch && matchesCategory && matchesVeg;
    });
  }, [dishes, searchQuery, selectedCategory, vegFilter]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-24 font-sans selection:bg-amber-500 selection:text-slate-950">
      
      <header className="relative overflow-hidden bg-slate-900/80 border-b border-slate-800/80 pt-8 pb-10 px-4 sm:px-6 lg:px-8 shadow-2xl backdrop-blur-xl">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="max-w-5xl mx-auto relative z-10 text-center space-y-3">
          
          <div className="flex items-center justify-between max-w-md mx-auto mb-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-950/80 border border-slate-800 shadow-inner">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                LIVE KITCHEN ONLINE
              </span>
            </div>

            <Link
              href="/cart"
              className="relative px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-400 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 hover:bg-amber-500 hover:text-slate-950 transition-all"
            >
              <span>🛒 CART</span>
              {cartCount > 0 && (
                <span className="bg-amber-500 text-slate-950 font-mono text-[10px] font-black px-1.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            TASTE & TREAT <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500">• Express Bistro</span>
          </h1>
          <p className="text-xs sm:text-sm font-extrabold text-slate-400 tracking-wider max-w-lg mx-auto uppercase">
            Artisanal Flavors • Instant Express • Realtime Kitchen
          </p>

          <div className="pt-3 max-w-md mx-auto flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs">🔍</span>
              <input 
                type="text" 
                placeholder="Search Paneer, Biryani, Drinks..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 text-xs font-bold text-white rounded-2xl border border-slate-800 focus:border-amber-500 outline-none transition-all placeholder-slate-600 shadow-inner"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              onClick={() => {
                if (vegFilter === 'all') setVegFilter('veg');
                else if (vegFilter === 'veg') setVegFilter('non-veg');
                else setVegFilter('all');
              }}
              className={`px-3.5 py-2.5 rounded-2xl border text-xs font-black transition-all flex items-center gap-1.5 shrink-0 ${
                vegFilter === 'veg' 
                  ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' 
                  : vegFilter === 'non-veg' 
                  ? 'bg-rose-500/10 border-rose-500/50 text-rose-400' 
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${vegFilter === 'veg' ? 'bg-emerald-500' : vegFilter === 'non-veg' ? 'bg-rose-500' : 'bg-amber-400'}`}></span>
              <span>{vegFilter === 'all' ? 'ALL' : vegFilter === 'veg' ? 'PURE VEG' : 'NON-VEG'}</span>
            </button>
          </div>

        </div>
      </header>

      {categories.length > 1 && (
        <div className="sticky top-0 z-20 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 py-3 px-4">
          <div className="max-w-5xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all duration-200 border ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-orange-500/20 scale-105'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-slate-900/60 rounded-3xl p-3.5 border border-slate-800/80 animate-pulse space-y-3">
                <div className="bg-slate-800/80 h-32 rounded-2xl w-full"></div>
                <div className="bg-slate-800/80 h-4 rounded-md w-3/4"></div>
                <div className="bg-slate-800/80 h-3 rounded-md w-1/2"></div>
                <div className="flex justify-between items-center pt-2">
                  <div className="bg-slate-800/80 h-5 rounded-md w-12"></div>
                  <div className="bg-slate-800/80 h-8 rounded-xl w-16"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="bg-slate-900/40 rounded-3xl p-12 text-center border border-slate-800/80 max-w-md mx-auto my-8 space-y-3">
            <span className="text-4xl block">🍲</span>
            <h3 className="text-lg font-black text-white uppercase tracking-wider">No Dishes Found</h3>
            <p className="text-slate-400 text-xs font-semibold">
              Try adjusting your search query or reset active filters.
            </p>
            <button 
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); setVegFilter('all'); }}
              className="mt-2 text-xs font-black text-amber-400 uppercase tracking-widest hover:underline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {filteredDishes.map((dish: any) => {
              const isAvailable = dish.is_available ?? dish.available ?? true;

              return (
                <div
                  key={dish.id}
                  className={`relative group bg-slate-900/60 rounded-3xl border border-slate-800/80 overflow-hidden transition-all duration-300 hover:border-amber-500/40 hover:shadow-2xl hover:shadow-amber-500/10 ${
                    !isAvailable ? 'opacity-65 grayscale-[40%]' : ''
                  }`}
                >
                  <DishItem dish={dish} />

                  {!isAvailable && (
                    <div className="absolute inset-0 z-10 bg-slate-950/80 backdrop-blur-[2px] flex items-center justify-center p-3">
                      <span className="bg-rose-500/90 text-white font-black text-[10px] sm:text-xs px-3.5 py-1.5 rounded-xl shadow-xl tracking-widest uppercase text-center border border-rose-400/30 -rotate-3">
                        OUT OF STOCK
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>

    </main>
  );
}