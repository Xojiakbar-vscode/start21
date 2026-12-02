import React from 'react';
import { Home, BookOpen, Gamepad2, Dumbbell, BarChart3 } from 'lucide-react';

export type NavigationTab = 'home' | 'lessons' | 'vocab_games' | 'practice' | 'progress';

interface BottomNavigationProps {
  currentTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  currentTab,
  onSelectTab,
}) => {
  const tabs = [
    { id: 'home' as NavigationTab, label: 'Bosh sahifa', icon: Home },
    { id: 'vocab_games' as NavigationTab, label: 'Lug‘at o‘yin', icon: Gamepad2 },
    { id: 'lessons' as NavigationTab, label: 'Darslar', icon: BookOpen },
    { id: 'practice' as NavigationTab, label: 'Praktika', icon: Dumbbell },
    { id: 'progress' as NavigationTab, label: 'Natijalar', icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#032b35]/95 backdrop-blur-xl border-t border-[#d4ff00]/15 px-2 py-2.5 safe-area-pb shadow-2xl">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-200 cursor-pointer select-none ${
                isActive
                  ? 'text-[#d4ff00] font-black scale-105'
                  : 'text-slate-300 hover:text-white font-medium'
              }`}
            >
              <div className={`p-1.5 rounded-xl transition-colors ${isActive ? 'bg-[#d4ff00]/15 border border-[#d4ff00]/25' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] tracking-tight mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
