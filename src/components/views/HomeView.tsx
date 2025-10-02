import React, { useEffect } from 'react';
import { Cloud, Zap, Search, Instagram, Video, FileText, Presentation } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Project } from '@/types';
import { useAnalytics } from '@/hooks/useAnalytics';
import { usePerformanceMonitoring } from '@/hooks/usePerformanceMonitoring';

export const HomeView: React.FC = () => {
  const { projects, setActiveView } = useAppStore();
  const { trackPageView, trackUserAction, trackFeatureUsage } = useAnalytics();
  const { startMeasure, endMeasure, trackMemoryUsage } = usePerformanceMonitoring();
  const recentProjects = projects.slice(0, 6);

  useEffect(() => {
    startMeasure('home_view_load');
    trackPageView('home', 'SwipeEdit - Hem');
    trackMemoryUsage();
    endMeasure('home_view_load', 'page_load');
  }, [trackPageView, startMeasure, endMeasure, trackMemoryUsage]);

  const quickActions = [
    { icon: <Cloud size={32} />, title: 'Lagra från ditt innehåll', description: 'Spara och organisera' },
    { icon: <Zap size={32} />, title: 'Utforska snabbredigering', description: 'Redigera direkt' },
    { icon: <Search size={32} />, title: 'Bläddra bland mallar', description: 'Tusentals mallar' },
  ];

  const emptyTemplates = [
    { icon: <Instagram size={24} />, label: 'Instagram-inlägg', dimensions: '1080x1080' },
    { icon: <Video size={24} />, label: 'Video', dimensions: '1920x1080' },
    { icon: <FileText size={24} />, label: 'Affisch', dimensions: 'A4' },
    { icon: <Presentation size={24} />, label: 'Presentation', dimensions: '16:9' },
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Hero Section */}
      <div className="gradient-hero p-12 text-white">
        <h1 className="text-4xl font-bold mb-4">Skapa vad som helst snabbt och enkelt</h1>
        <div className="grid grid-cols-3 gap-6 mt-8">
          {quickActions.map((action, index) => (
            <button
              key={index}
              className="bg-white/95 text-gray-800 p-6 rounded-xl hover:bg-white transition-all"
              onClick={() => {
                trackUserAction('quick_action_click', action.title);
                trackFeatureUsage('quick_actions', action.title);
                if (index === 0) setActiveView('editor');
                else if (index === 1) setActiveView('editor');
                else if (index === 2) setActiveView('templates');
              }}
            >
              <div className="text-primary mb-3">{action.icon}</div>
              <h3 className="font-semibold mb-1">{action.title}</h3>
              <p className="text-sm text-muted-foreground">{action.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Files */}
      {recentProjects.length > 0 && (
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Senaste filer</h2>
            <button
              onClick={() => setActiveView('projects')}
              className="text-primary hover:underline text-sm"
            >
              Visa alla
            </button>
          </div>
          <div className="grid grid-cols-6 gap-4">
            {recentProjects.map((project) => (
              <ProjectCard key={project.id} project={project} onSelect={() => setActiveView('editor')} />
            ))}
          </div>
        </div>
      )}

      {/* Empty Templates */}
      <div className="p-6">
        <h2 className="text-xl font-semibold mb-4">Tomma sidor</h2>
        <div className="grid grid-cols-8 gap-4">
          {emptyTemplates.map((template, index) => (
            <button
              key={index}
              className="flex flex-col items-center gap-2 p-4 border rounded-lg hover:border-primary hover:bg-accent transition-all"
              onClick={() => setActiveView('editor')}
            >
              <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                {template.icon}
              </div>
              <span className="text-xs text-center">{template.label}</span>
              <span className="text-xs text-muted-foreground">{template.dimensions}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Browse Templates */}
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Bläddra bland mallar</h2>
          <button
            onClick={() => setActiveView('templates')}
            className="text-primary hover:underline text-sm"
          >
            Visa alla
          </button>
        </div>
        <div className="text-center py-12 bg-muted rounded-lg">
          <p className="text-muted-foreground mb-4">Utforska tusentals professionella mallar</p>
          <button
            onClick={() => setActiveView('templates')}
            className="adobe-button bg-primary text-primary-foreground px-6 py-2"
          >
            Utforska mallar
          </button>
        </div>
      </div>
    </div>
  );
};

const ProjectCard: React.FC<{ project: Project; onSelect: () => void }> = ({ project, onSelect }) => {
  return (
    <button onClick={onSelect} className="template-card group text-left">
      <div className="aspect-[3/4] bg-muted relative">
        {project.thumbnail && (
          <img
            src={project.thumbnail}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      <div className="p-3">
        <h3 className="text-sm font-medium truncate">{project.title}</h3>
        <p className="text-xs text-muted-foreground">
          {new Date(project.updatedAt).toLocaleDateString('sv-SE')}
        </p>
      </div>
    </button>
  );
};