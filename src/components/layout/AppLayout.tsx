import React from 'react';
import { Header } from './Header';
import { BottomNavigation } from './BottomNavigation';
import type { NavigationTab } from './BottomNavigation';

interface AppLayoutProps {
  children: React.ReactNode;
  currentTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  streakDays?: number;
  onBack?: () => void;
  title?: string;
  hideNav?: boolean;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  currentTab,
  onSelectTab,
  streakDays = 1,
  onBack,
  title,
  hideNav = false,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Header streakDays={streakDays} onBack={onBack} title={title} />
      
      <main className={`flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:px-6 ${hideNav ? 'pb-12' : 'pb-28'}`}>
        {children}
      </main>

      {!hideNav && (
        <BottomNavigation currentTab={currentTab} onSelectTab={onSelectTab} />
      )}
    </div>
  );
};
