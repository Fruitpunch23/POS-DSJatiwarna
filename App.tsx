import React from 'react';
import { useStore } from './store/useStore';
import { Login } from './components/Login';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Cashier } from './components/Cashier';
import { MenuManager } from './components/MenuManager';
import { TenantManager } from './components/TenantManager';
import { UserManager } from './components/UserManager';
import { Reports } from './components/Reports';

const App: React.FC = () => {
  const { currentUser, currentView } = useStore();

  if (!currentUser) {
    return <Login />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'cashier':
        return <Cashier />;
      case 'menu':
        return <MenuManager />;
      case 'tenants':
        return <TenantManager />;
      case 'users':
        return <UserManager />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout>
      <div className="animate-fade-in">
        {renderView()}
      </div>
    </Layout>
  );
};

export default App;
