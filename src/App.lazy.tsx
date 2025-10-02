import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { AuthProvider } from '@/contexts/AuthContext';
import { AuthGate } from '@/components/auth/AuthGate';
import { useAppStore } from '@/store/appStore';
import { MonitoringProvider } from '@/lib/monitoring';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

// Lazy load all views for code splitting
const HomeView = lazy(() => import('@/components/views/HomeView').then(m => ({ default: m.HomeView })));
const ProjectsView = lazy(() => import('@/components/views/ProjectsView').then(m => ({ default: m.ProjectsView })));
const TemplatesView = lazy(() => import('@/components/views/TemplatesView').then(m => ({ default: m.TemplatesView })));
const CalendarView = lazy(() => import('@/components/views/CalendarView').then(m => ({ default: m.CalendarView })));
const EditorView = lazy(() => import('@/components/views/EditorView').then(m => ({ default: m.EditorView })));
const VideoView = lazy(() => import('@/components/views/VideoView').then(m => ({ default: m.VideoView })));
const PhotoView = lazy(() => import('@/components/views/PhotoView').then(m => ({ default: m.PhotoView })));
const SettingsView = lazy(() => import('@/components/views/SettingsView').then(m => ({ default: m.SettingsView })));

// Loading component for lazy routes
const RouteLoading = () => (
  <div className="flex items-center justify-center h-full">
    <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
  </div>
);

const AppContent: React.FC = () => {
  const { activeView } = useAppStore();
  const [guestMode, setGuestMode] = React.useState(false);

  const renderView = () => {
    const viewMap: Record<string, React.ReactElement> = {
      home: <HomeView />,
      projects: <ProjectsView />,
      templates: <TemplatesView />,
      calendar: <CalendarView />,
      editor: <EditorView />,
      video: <VideoView />,
      photo: <PhotoView />,
      settings: <SettingsView />,
    };

    return (
      <Suspense fallback={<RouteLoading />}>
        {viewMap[activeView] || <HomeView />}
      </Suspense>
    );
  };

  const appContent = (
    <div className="h-screen flex flex-col bg-background">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <ErrorBoundary level="view">
          {renderView()}
        </ErrorBoundary>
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
