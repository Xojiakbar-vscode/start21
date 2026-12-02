import React from 'react';
import { Home, Layers, HelpCircle, Settings } from 'lucide-react';
import type { AppMessages } from '../../utils/i18n';

export type AppTab = 'home' | 'flash' | 'quiz' | 'settings';

interface BottomNavigationProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  msg: AppMessages;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onSelectTab,
  msg,
}) => {
  const tabs: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: msg.navHome, icon: Home },
    { id: 'flash', label: msg.flashcardsLabel, icon: Layers },
    { id: 'quiz', label: msg.quizLabel, icon: HelpCircle },
    { id: 'settings', label: msg.settingsTitle, icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#032b35]/95 backdrop-blur-xl border-t border-[#d4ff00]/15 px-2 py-2 shadow-2xl">
      <div className="max-w-lg mx-auto grid grid-cols-4 gap-1">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 cursor-pointer select-none min-w-0 ${
                isActive
                  ? 'text-[#d4ff00] font-black'
                  : 'text-slate-300 hover:text-white font-semibold'
              }`}
            >
              <div
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-[#d4ff00]/15 border border-[#d4ff00]/30 shadow-inner'
                    : ''
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] sm:text-[11px] tracking-tight mt-0.5 truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
