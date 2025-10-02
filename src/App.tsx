import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { HomeView } from '@/components/views/HomeView';
import { ProjectsView } from '@/components/views/ProjectsView';
import { TemplatesView } from '@/components/views/TemplatesView';
import { CalendarView } from '@/components/views/CalendarView';
import { EditorView } from '@/components/views/EditorView';
import { VideoView } from '@/components/views/VideoView';
import { PhotoView } from '@/components/views/PhotoView';
import { SettingsView } from '@/components/views/SettingsView';
import { AuthProvider } from '@/contexts/AuthContext';
import { AuthGate } from '@/components/auth/AuthGate';
import { useAppStore } from '@/store/appStore';
import { MonitoringProvider } from '@/lib/monitoring';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

const AppContent: React.FC = () => {
  const { activeView } = useAppStore();
  const [guestMode, setGuestMode] = useState(false);

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return <HomeView />;
      case 'projects':
        return <ProjectsView />;
      case 'templates':
        return <TemplatesView />;
      case 'calendar':
        return <CalendarView />;
      case 'editor':
        return <EditorView />;
      case 'video':
        return <VideoView />;
      case 'photo':
        return <PhotoView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <HomeView />;
    }
  };

  const appContent = (
    <div className="h-screen flex flex-col bg-background">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        {renderView()}
      </div>
    </div>
  );

  if (guestMode) {
    return appContent;
  }

  return (
    <AuthGate onShowWelcome={() => setGuestMode(true)}>
      {appContent}
    </AuthGate>
  );
};

function App() {
  return (
    <ErrorBoundary level="page">
      <MonitoringProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </MonitoringProvider>
    </ErrorBoundary>
  );
}

export default App;