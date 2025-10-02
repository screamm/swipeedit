import React from 'react';
import {
  Home,
  FolderOpen,
  Layout,
  Calendar,
  Video,
  Image,
  FileText,
  Settings,
  HelpCircle,
  LogOut
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  view: 'home' | 'projects' | 'templates' | 'calendar' | 'editor';
}

export const Sidebar: React.FC = () => {
  const { sidebarOpen, activeView, setActiveView } = useAppStore();

  const mainItems: SidebarItem[] = [
    { id: 'home', label: 'Hem', icon: <Home size={20} />, view: 'home' },
    { id: 'projects', label: 'Dina saker', icon: <FolderOpen size={20} />, view: 'projects' },
    { id: 'templates', label: 'Utforska', icon: <Layout size={20} />, view: 'templates' },
    { id: 'calendar', label: 'Kalender', icon: <Calendar size={20} />, view: 'calendar' },
  ];

  const createItems = [
    { id: 'video', label: 'Video', icon: <Video size={20} />, action: () => setActiveView('video') },
    { id: 'image', label: 'Foto', icon: <Image size={20} />, action: () => setActiveView('photo') },
    { id: 'document', label: 'Dokument', icon: <FileText size={20} />, action: undefined },
  ];

  if (!sidebarOpen) return null;

  return (
    <aside className="w-64 border-r border-border bg-background h-[calc(100vh-3.5rem)] overflow-y-auto">
      <div className="p-4">
        {/* Main Navigation */}
        <div className="space-y-1">
          {mainItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.view)}
              className={`sidebar-item w-full text-left ${
                activeView === item.view ? 'bg-accent' : ''
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Create Section */}
        <div className="mt-6 pt-6 border-t border-border">
          <h3 className="px-4 text-sm font-semibold text-muted-foreground mb-2">
            Skapa nytt
          </h3>
          <div className="space-y-1">
            {createItems.map((item) => (
              <button
                key={item.id}
                onClick={item.action}
                className="sidebar-item w-full text-left"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-6 pt-6 border-t border-border space-y-1">
          <button className="sidebar-item w-full text-left">
            <Settings size={20} />
            <span>Inställningar</span>
          </button>
          <button className="sidebar-item w-full text-left">
            <HelpCircle size={20} />
            <span>Hjälp</span>
          </button>
          <button className="sidebar-item w-full text-left text-destructive">
            <LogOut size={20} />
            <span>Logga ut</span>
          </button>
        </div>
      </div>
    </aside>
  );
};