'use client';
import { useCart } from '../context/CartContext';

export default function AddToCartButton({ dish }: { dish: any }) {
  const { addToCart } = useCart();
  return (
    <button 
      onClick={() => addToCart(dish)}
      className="bg-black text-white px-4 py-2 rounded-lg w-full"
    >
      Add to Order
    </button>
  );
}