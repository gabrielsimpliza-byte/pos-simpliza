import React, { useState, useEffect } from 'react';
import MenuScreen from './components/MenuScreen';
import OrderScreen from './components/OrderScreen';
import TableScreen from './components/TableScreen';
import ManagementScreen from './components/ManagementScreen';
import LoginScreen from './components/LoginScreen';
import RegistrationScreen from './components/RegistrationScreen';
import { useApp } from './context/AppContext';
import { SalesMode, Screen, SalesView, AuthView } from './types';

interface ScreenState {
  screen: Screen;
  mode?: SalesMode;
  id?: number;
}

function App() {
  const { state } = useApp();
  const [screenState, setScreenState] = useState<ScreenState>({ screen: 'sales' });
  const [activeSalesView, setActiveSalesView] = useState<SalesView>('mesas');
  const [authView, setAuthView] = useState<AuthView>('login');

  useEffect(() => {
    const root = window.document.documentElement;
    if (state.isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.isDarkMode]);

  const navigateTo = (screen: Screen, mode?: SalesMode, id?: number) => {
    setScreenState({ screen, mode, id });
  };
  
  if (!state.isAuthenticated) {
    if (authView === 'login') {
      return <LoginScreen onNavigateToRegister={() => setAuthView('register')} />;
    }
    if (authView === 'register') {
      return <RegistrationScreen onNavigateToLogin={() => setAuthView('login')} />;
    }
  }

  const renderContent = () => {
    const { screen, mode, id } = screenState;
    const tableScreenProps = {
        onSelect: (m: SalesMode, i: number) => navigateTo('order', m, i),
        onSelectBalcao: () => navigateTo('order', 'balcao', 1),
        setActiveView: () => navigateTo('management'),
        activeSalesView: activeSalesView,
        onSalesViewChange: setActiveSalesView,
    };

    switch (screen) {
      case 'order':
        if (mode && id) {
          return <OrderScreen mode={mode} id={id} onBack={() => navigateTo('sales')} onAddItem={navigateTo} />;
        }
        return <TableScreen {...tableScreenProps} />;
      case 'menu':
        if (mode && id) {
            return <MenuScreen mode={mode} id={id} onBack={() => navigateTo('order', mode, id)} />;
        }
        return <TableScreen {...tableScreenProps} />;
      case 'management':
        return <ManagementScreen setActiveView={() => navigateTo('sales')} />;
      case 'sales':
      default:
        return <TableScreen {...tableScreenProps} />;
    }
  };

  return (
    <div className="font-sans antialiased text-slate-800 bg-slate-100 dark:bg-slate-900 dark:text-slate-200 min-h-screen">
      <div className="w-full md:max-w-3xl lg:max-w-5xl mx-auto h-screen bg-slate-50 dark:bg-slate-800 shadow-2xl flex flex-col overflow-hidden md:border md:border-slate-200 dark:md:border-slate-700 md:rounded-lg">
        <main className="flex-grow overflow-y-auto scrollbar-hide">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;