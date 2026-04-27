import { Routes, Route } from 'react-router';
import { Toaster } from '@/components/ui/sonner';
import { POSProvider } from '@/hooks/usePOS';
import { Layout } from '@/components/Layout';
import { POSPage } from '@/pages/POSPage';
import { CartPage } from '@/pages/CartPage';
import { OrdersPage } from '@/pages/OrdersPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { SettingsPage } from '@/pages/SettingsPage';

function App() {
  return (
    <POSProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<POSPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
      <Toaster position="top-right" />
    </POSProvider>
  );
}

export default App;
