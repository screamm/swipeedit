import React, { useState } from 'react';
import { Search, Bell, HelpCircle, User, Menu, Settings, X } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { SocialAccountManager } from '@/components/social/SocialAccountManager';

export const Header: React.FC = () => {
  const { searchQuery, setSearchQuery, toggleSidebar, user } = useAppStore();
  const [showSettings, setShowSettings] = useState(false);

  return (
    <header className="h-14 border-b border-border bg-background flex items-center px-4 gap-4">
      {/* Logo and Menu */}
      <div className="flex items-center gap-2">
        <button
          onClick={toggleSidebar}
          className="p-2 hover:bg-accent rounded-lg transition-colors"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-adobe-red rounded flex items-center justify-center text-white font-bold">
            S
          </div>
          <span className="font-semibold">SwipeEdit</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex-1 max-w-2xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="text"
            placeholder="Sök mallar, projekt eller verktyg..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-secondary rounded-lg outline-none focus:ring-2 focus:ring-primary transition-all"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button className="p-2 hover:bg-accent rounded-lg transition-colors">
          <Bell size={20} />
        </button>
        <button className="p-2 hover:bg-accent rounded-lg transition-colors">
          <HelpCircle size={20} />
        </button>
        <button
          onClick={() => setShowSettings(true)}
          className="p-2 hover:bg-accent rounded-lg transition-colors"
          title="Inställningar"
        >
          <Settings size={20} />
        </button>
        <button className="px-3 py-1.5 bg-adobe-purple text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium">
          Påbörja kostnadsfri provperiod
        </button>
        <button className="p-2 hover:bg-accent rounded-lg transition-colors">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
          ) : (
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white">
              <User size={16} />
            </div>
          )}
        </button>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-border">
              <h2 className="text-2xl font-bold">Inställningar</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="p-2 hover:bg-accent rounded-lg"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
              <SocialAccountManager />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};