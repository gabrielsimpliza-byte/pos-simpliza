import React from 'react';
import { SettingsIcon, TableIcon } from './Icons';
import { View } from '../types';

interface BottomNavProps {
  activeView: View;
  setActiveView: (view: View) => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
  const activeClasses = 'text-blue-500 dark:text-blue-400';
  const inactiveClasses = 'text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400';
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${isActive ? activeClasses : inactiveClasses}`}
    >
      {icon}
      <span className="text-xs mt-1">{label}</span>
    </button>
  );
};

const BottomNav: React.FC<BottomNavProps> = ({ activeView, setActiveView }) => {
  const salesItem = (
    <NavItem
      key="sales"
      icon={<TableIcon className="w-6 h-6" />}
      label="Vendas"
      isActive={activeView === 'sales'}
      onClick={() => setActiveView('sales')}
    />
  );

  const managementItem = (
    <NavItem
      key="management"
      icon={<SettingsIcon className="w-6 h-6" />}
      label="Gestão"
      isActive={activeView === 'management'}
      onClick={() => setActiveView('management')}
    />
  );

  return (
    <div className="w-full h-16 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg flex z-50">
      {salesItem}
      {managementItem}
    </div>
  );
};

export default BottomNav;