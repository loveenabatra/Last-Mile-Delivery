import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { DemoRoleBanner } from './components/common/DemoRoleBanner';

// Layouts
import { CustomerLayout } from './layouts/CustomerLayout';
import { AgentLayout } from './layouts/AgentLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Auth Pages
import { LandingPage } from './pages/auth/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { CustomerLoginPage } from './pages/auth/CustomerLoginPage';
import { AgentLoginPage } from './pages/auth/AgentLoginPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Customer Pages
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { CustomerOrders } from './pages/customer/CustomerOrders';
import { CustomerCreateOrder } from './pages/customer/CustomerCreateOrder';
import { CustomerOrderDetails } from './pages/customer/CustomerOrderDetails';
import { CustomerLiveTracking } from './pages/customer/CustomerLiveTracking';
import { CustomerReschedule } from './pages/customer/CustomerReschedule';
import { CustomerProfile } from './pages/customer/CustomerProfile';

// Agent Pages
import { AgentDashboard } from './pages/agent/AgentDashboard';
import { AgentDeliveries } from './pages/agent/AgentDeliveries';
import { AgentDeliveryDetails } from './pages/agent/AgentDeliveryDetails';
import { AgentHistory } from './pages/agent/AgentHistory';
import { AgentProfile } from './pages/agent/AgentProfile';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminOrderDetails } from './pages/admin/AdminOrderDetails';
import { AdminAssignment } from './pages/admin/AdminAssignment';
import { AdminAgents } from './pages/admin/AdminAgents';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminZones } from './pages/admin/AdminZones';
import { AdminAreas } from './pages/admin/AdminAreas';
import { AdminRateCards } from './pages/admin/AdminRateCards';
import { AdminTrackingMonitor } from './pages/admin/AdminTrackingMonitor';
import { AdminNotifications } from './pages/admin/AdminNotifications';
import { AdminSettings } from './pages/admin/AdminSettings';

const STORAGE_ROUTE_KEY = 'lastmile_current_route';

const AppRouter: React.FC = () => {
  const { isAuthenticated, currentRole } = useAuth();
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    const hash = window.location.hash.replace('#', '');
    const saved = localStorage.getItem(STORAGE_ROUTE_KEY);
    return hash || saved || '/';
  });

  const navigate = (route: string) => {
    window.location.hash = route;
    localStorage.setItem(STORAGE_ROUTE_KEY, route);
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Listen to hash changes for browser back/forward buttons
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || '/';
      setCurrentRoute(hash);
      localStorage.setItem(STORAGE_ROUTE_KEY, hash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Enforce role isolation and correct dashboard routing on auth change
  useEffect(() => {
    if (isAuthenticated) {
      if (currentRole === 'CUSTOMER' && !currentRoute.startsWith('/customer/')) {
        navigate('/customer/dashboard');
      } else if (currentRole === 'AGENT' && !currentRoute.startsWith('/agent/')) {
        navigate('/agent/dashboard');
      } else if (currentRole === 'ADMIN' && !currentRoute.startsWith('/admin/')) {
        navigate('/admin/dashboard');
      }
    }
  }, [isAuthenticated, currentRole]);

  // --- Render Unauthenticated / Public Flows & Dedicated Login Pages ---
  if (!isAuthenticated) {
    if (currentRoute === '/login/customer' || currentRoute === '/customer/login') {
      return <LoginPage onNavigate={navigate} defaultRole="CUSTOMER" />;
    }
    if (currentRoute === '/login/agent' || currentRoute === '/agent/login') {
      return <LoginPage onNavigate={navigate} defaultRole="AGENT" />;
    }
    if (currentRoute === '/login/admin' || currentRoute === '/admin/login') {
      return <LoginPage onNavigate={navigate} defaultRole="ADMIN" />;
    }
    if (currentRoute === '/register' || currentRoute === '/auth/register') {
      return <RegisterPage onNavigate={navigate} />;
    }
    // Default at start of app is the Unified Login Portal
    return <LoginPage onNavigate={navigate} defaultRole="CUSTOMER" />;
  }

  // --- Render Customer Views (Strictly Customer Data & Interfaces) ---
  if (currentRole === 'CUSTOMER') {
    let customerContent = <CustomerDashboard onNavigate={navigate} />;

    if (currentRoute === '/customer/orders/new') {
      customerContent = <CustomerCreateOrder onNavigate={navigate} />;
    } else if (currentRoute.startsWith('/customer/orders/') && currentRoute.endsWith('/tracking')) {
      const orderId = currentRoute.split('/')[3];
      customerContent = <CustomerLiveTracking orderId={orderId} onNavigate={navigate} />;
    } else if (currentRoute.startsWith('/customer/orders/') && currentRoute.endsWith('/reschedule')) {
      const orderId = currentRoute.split('/')[3];
      customerContent = <CustomerReschedule orderId={orderId} onNavigate={navigate} />;
    } else if (currentRoute.startsWith('/customer/orders/') && currentRoute.split('/').length === 4) {
      const orderId = currentRoute.split('/')[3];
      customerContent = <CustomerOrderDetails orderId={orderId} onNavigate={navigate} />;
    } else if (currentRoute === '/customer/orders') {
      customerContent = <CustomerOrders onNavigate={navigate} />;
    } else if (currentRoute === '/customer/profile') {
      customerContent = <CustomerProfile onNavigate={navigate} />;
    } else {
      customerContent = <CustomerDashboard onNavigate={navigate} />;
    }

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        <DemoRoleBanner onNavigate={navigate} />
        <CustomerLayout currentRoute={currentRoute} onNavigate={navigate}>
          {customerContent}
        </CustomerLayout>
      </div>
    );
  }

  // --- Render Delivery Agent Views (Strictly Agent Console & Runs) ---
  if (currentRole === 'AGENT') {
    let agentContent = <AgentDashboard onNavigate={navigate} />;

    if (currentRoute.startsWith('/agent/deliveries/') && currentRoute.split('/').length === 4) {
      const orderId = currentRoute.split('/')[3];
      agentContent = <AgentDeliveryDetails orderId={orderId} onNavigate={navigate} />;
    } else if (currentRoute === '/agent/deliveries') {
      agentContent = <AgentDeliveries onNavigate={navigate} />;
    } else if (currentRoute === '/agent/history') {
      agentContent = <AgentHistory onNavigate={navigate} />;
    } else if (currentRoute === '/agent/profile') {
      agentContent = <AgentProfile onNavigate={navigate} />;
    } else {
      agentContent = <AgentDashboard onNavigate={navigate} />;
    }

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        <DemoRoleBanner onNavigate={navigate} />
        <AgentLayout currentRoute={currentRoute} onNavigate={navigate}>
          {agentContent}
        </AgentLayout>
      </div>
    );
  }

  // --- Render Admin Operations Views (Strictly Operations HQ Radar & Controls) ---
  if (currentRole === 'ADMIN') {
    let adminContent = <AdminDashboard onNavigate={navigate} />;

    if (currentRoute.startsWith('/admin/orders/') && currentRoute.split('/').length === 4) {
      const orderId = currentRoute.split('/')[3];
      adminContent = <AdminOrderDetails orderId={orderId} onNavigate={navigate} />;
    } else if (currentRoute === '/admin/orders') {
      adminContent = <AdminOrders onNavigate={navigate} />;
    } else if (currentRoute === '/admin/assignment') {
      adminContent = <AdminAssignment onNavigate={navigate} />;
    } else if (currentRoute === '/admin/agents') {
      adminContent = <AdminAgents onNavigate={navigate} />;
    } else if (currentRoute === '/admin/customers') {
      adminContent = <AdminCustomers onNavigate={navigate} />;
    } else if (currentRoute === '/admin/zones') {
      adminContent = <AdminZones onNavigate={navigate} />;
    } else if (currentRoute === '/admin/areas') {
      adminContent = <AdminAreas onNavigate={navigate} />;
    } else if (currentRoute === '/admin/rate-cards') {
      adminContent = <AdminRateCards onNavigate={navigate} />;
    } else if (currentRoute === '/admin/tracking') {
      adminContent = <AdminTrackingMonitor onNavigate={navigate} />;
    } else if (currentRoute === '/admin/notifications') {
      adminContent = <AdminNotifications onNavigate={navigate} />;
    } else if (currentRoute === '/admin/settings') {
      adminContent = <AdminSettings onNavigate={navigate} />;
    } else {
      adminContent = <AdminDashboard onNavigate={navigate} />;
    }

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        <DemoRoleBanner onNavigate={navigate} />
        <AdminLayout currentRoute={currentRoute} onNavigate={navigate}>
          {adminContent}
        </AdminLayout>
      </div>
    );
  }

  return null;
};

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ToastProvider>
  );
}
