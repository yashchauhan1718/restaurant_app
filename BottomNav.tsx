'use client';
import { useCart } from '../context/CartContext';
import Link from 'next/link';

export default function BottomNav() {
  const { cart } = useCart();
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-slate-200 p-4 flex justify-around items-center shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-50">
      <Link href="/" className="flex flex-col items-center text-slate-500 hover:text-orange-600 transition">
        <span className="text-xl">🏠</span>
        <span className="text-[10px] font-bold uppercase">Menu</span>
      </Link>
      
      <Link href="/cart" className="relative flex flex-col items-center text-slate-500 hover:text-orange-600 transition">
        <span className="text-xl">🛒</span>
        {totalItems > 0 && (
          <span className="absolute -top-2 -right-2 bg-orange-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
            {totalItems}
          </span>
        )}
        <span className="text-[10px] font-bold uppercase">Cart</span>
      </Link>
    </div>
  );
}