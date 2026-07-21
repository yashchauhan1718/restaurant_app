// src/app/components/ViewCartButton.tsx
'use client';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/CartContext'; // Sahi path check kar lena

export default function ViewCartButton() {
  const { cart } = useCart();
  const router = useRouter();

  // Cart mein total kitne items hain count karo
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Agar cart khali hai, toh button mat dikhao
  if (totalItems === 0) return null;

  return (
    <button 
      onClick={() => router.push('/cart')}
      className="fixed bottom-6 right-6 bg-orange-600 text-white px-6 py-3 rounded-full shadow-lg font-bold hover:bg-orange-700 transition-all z-50"
    >
      View Cart ({totalItems} items)
    </button>
  );
}