'use client';

import { useState, useEffect } from 'react';

export default function DishItem({ dish }: { dish: any }) {
  const [quantity, setQuantity] = useState(0);

  useEffect(() => {
    const syncCart = () => {
      const saved = localStorage.getItem('tat_cart');
      if (saved) {
        try {
          const cart = JSON.parse(saved);
          const found = cart.find((item: any) => item.id === dish.id);
          setQuantity(found ? found.quantity || 1 : 0);
        } catch (e) {
          console.error(e);
        }
      } else {
        setQuantity(0);
      }
    };

    syncCart();
    window.addEventListener('cart-updated', syncCart);
    return () => window.removeEventListener('cart-updated', syncCart);
  }, [dish.id]);

  const updateCart = (newQty: number) => {
    setQuantity(newQty);
    const saved = localStorage.getItem('tat_cart');
    let cart: any[] = saved ? JSON.parse(saved) : [];

    if (newQty <= 0) {
      cart = cart.filter((item) => item.id !== dish.id);
    } else {
      const index = cart.findIndex((item) => item.id === dish.id);
      if (index > -1) {
        cart[index].quantity = newQty;
      } else {
        cart.push({ ...dish, quantity: newQty });
      }
    }

    localStorage.setItem('tat_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cart-updated'));
  };

  return (
    <div className="p-3 sm:p-4 flex flex-col justify-between h-full space-y-3">
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
        {dish.image_url ? (
          <img src={dish.image_url} alt={dish.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-700 text-xs font-black">
            NO IMAGE
          </div>
        )}
        <span
          className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider shadow-lg ${
            (dish.is_veg ?? dish.veg ?? true)
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-rose-500 text-white'
          }`}
        >
          {(dish.is_veg ?? dish.veg ?? true) ? 'VEG' : 'NON-VEG'}
        </span>
      </div>

      <div className="space-y-1 flex-1">
        <h3 className="text-sm font-black text-white line-clamp-1">{dish.name}</h3>
        {dish.description && (
          <p className="text-[11px] text-slate-400 font-semibold line-clamp-2">{dish.description}</p>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
        <span className="text-sm font-black text-amber-400">₹{dish.price}</span>

        {quantity === 0 ? (
          <button
            onClick={() => updateCart(1)}
            className="px-4 py-1.5 bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wider shadow-md hover:scale-105 active:scale-95 transition-all"
          >
            ADD
          </button>
        ) : (
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <button
              onClick={() => updateCart(quantity - 1)}
              className="px-2.5 py-1 text-slate-400 hover:text-white font-black text-xs"
            >
              -
            </button>
            <span className="px-2 text-xs font-black text-amber-400">{quantity}</span>
            <button
              onClick={() => updateCart(quantity + 1)}
              className="px-2.5 py-1 text-slate-400 hover:text-white font-black text-xs"
            >
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
}