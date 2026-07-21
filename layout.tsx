import './globals.css';
import { CartProvider } from './context/CartContext';
import BottomNav from './components/BottomNav';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50">
        <CartProvider>
          <div className="pb-24"> {/* Nav-bar ke liye jagah chodi */}
            {children}
          </div>
          <BottomNav />
        </CartProvider>
      </body>
    </html>
  );
}