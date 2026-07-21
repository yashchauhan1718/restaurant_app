// src/app/components/DishControls.tsx
'use client';
import { useCart } from '../context/CartContext';

export default function DishControls({ dish }: { dish: any }) {
  const { addToCart, removeFromCart, getItemQuantity } = useCart();
  const quantity = getItemQuantity(dish.id);

  // Agar item cart mein nahi hai, toh "Add to Order" dikhao
  if (quantity === 0) {
    return (
      <button 
        onClick={() => addToCart(dish)} 
        className="bg-black text-white w-full p-2 rounded mt-2 hover:bg-gray-800 transition"
      >
        Add to Order
      </button>
    );
  }

  // Agar item cart mein hai, toh + aur - dikhao
  return (
    <div className="flex items-center justify-between bg-white border border-gray-300 p-2 rounded mt-2">
      <button onClick={() => removeFromCart(dish.id)} className="px-3 font-bold text-lg">-</button>
      <span className="font-bold">{quantity}</span>
      <button onClick={() => addToCart(dish)} className="px-3 font-bold text-lg">+</button>
    </div>
  );
}