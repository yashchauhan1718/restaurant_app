'use client';
import { useCart } from '../context/CartContext';
import Link from 'next/link';

export default function CartStatus() {
  const { cart } = useCart();
  return (
    <div className="text-center mb-6">
      <Link href="/cart" className="bg-orange-500 text-white px-6 py-2 rounded-full font-bold">
        View Cart ({cart?.length || 0} items)
      </Link>
    </div>
  );
}