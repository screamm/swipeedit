import React, { useState } from 'react';
import { Grid, List, Plus, Star, MoreVertical, Folder, Filter } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Project } from '@/types';

export const ProjectsView: React.FC = () => {
  const { projects, selectProject, setActiveView } = useAppStore();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState<'files' | 'projects' | 'library' | 'favorites'>('files');

  const favoriteProjects = projects.filter(p => p.isFavorite);
  const displayProjects = activeTab === 'favorites' ? favoriteProjects : projects;

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="border-b border-border p-6">
        <h1 className="text-2xl font-bold mb-4">Dina saker</h1>

        {/* Tabs */}
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab('files')}
            className={`pb-2 border-b-2 transition-colors ${
              activeTab === 'files' ? 'border-primary text-primary' : 'border-transparent'
            }`}
          >
            Filer
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`pb-2 border-b-2 transition-colors flex items-center gap-1 ${
              activeTab === 'projects' ? 'border-primary text-primary' : 'border-transparent'
            }`}
          >
            Projekt <span className="text-xs bg-primary text-white px-1.5 py-0.5 rounded">NYTT</span>
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`pb-2 border-b-2 transition-colors ${
              activeTab === 'library' ? 'border-primary text-primary' : 'border-transparent'
            }`}
          >
            Bibliotek
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`pb-2 border-b-2 transition-colors ${
              activeTab === 'favorites' ? 'border-primary text-primary' : 'border-transparent'
            }`}
          >
            Favoriter
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="p-4 flex justify-between items-center border-b border-border">
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 px-3 py-1.5 border rounded-lg hover:bg-accent">
            <Filter size={16} />
            <span className="text-sm">Filter</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-accent' : 'hover:bg-accent'}`}
          >
            <Grid size={18} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-accent' : 'hover:bg-accent'}`}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {displayProjects.length === 0 ? (
          <EmptyState />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-6 gap-4">
            {displayProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={() => {
                  selectProject(project);
                  setActiveView('editor');
                }}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {displayProjects.map((project) => (
              <ProjectListItem
                key={project.id}
                project={project}
                onClick={() => {
                  selectProject(project);
                  setActiveView('editor');
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ProjectCard: React.FC<{ project: Project; onClick: () => void }> = ({ project, onClick }) => {
  return (
    <div className="template-card group cursor-pointer" onClick={onClick}>
      <div className="aspect-[3/4] bg-muted relative">
        {project.thumbnail ? (
          <img
            src={project.thumbnail}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Folder size={48} className="text-muted-foreground" />
          </div>
        )}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button className="p-1 bg-background rounded shadow-sm hover:shadow-md">
            <Star size={16} className={project.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''} />
          </button>
        </div>
      </div>
      <div className="p-3">
        <h3 className="text-sm font-medium truncate">{project.title}</h3>
        <p className="text-xs text-muted-foreground">
          {new Date(project.updatedAt).toLocaleDateString('sv-SE')}
        </p>
      </div>
    </div>
  );
};

const ProjectListItem: React.FC<{ project: Project; onClick: () => void }> = ({ project, onClick }) => {
  return (
    <div
      className="flex items-center gap-4 p-3 hover:bg-accent rounded-lg cursor-pointer"
      onClick={onClick}
    >
      <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
        {project.thumbnail ? (
          <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover rounded" />
        ) : (
          <Folder size={24} className="text-muted-foreground" />
        )}
      </div>
      <div className="flex-1">
        <h3 className="font-medium">{project.title}</h3>
        <p className="text-sm text-muted-foreground">
          Uppdaterad {new Date(project.updatedAt).toLocaleDateString('sv-SE')}
        </p>
      </div>
      <button className="p-2 hover:bg-background rounded-lg">
        <Star size={18} className={project.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''} />
      </button>
      <button className="p-2 hover:bg-background rounded-lg">
        <MoreVertical size={18} />
      </button>
    </div>
  );
};

const EmptyState: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-24">
      <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center mb-6">
        <Folder size={48} className="text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">Inga projekt än</h3>
      <p className="text-muted-foreground text-center max-w-sm mb-6">
        Börja skapa genom att välja en mall eller skapa från grunden
      </p>
      <button className="adobe-button bg-primary text-primary-foreground px-6 py-2 flex items-center gap-2">
        <Plus size={18} />
        Skapa nytt projekt
      </button>
    </div>
  );
};