import { create } from 'zustand';
import { Project, Template, CalendarEvent, User } from '@/types';
import { projectStorage, eventStorage, userStorage, settingsStorage } from '@/lib/storage';

interface AppState {
  // User
  user: User | null;
  setUser: (user: User | null) => void;

  // Projects
  projects: Project[];
  selectedProject: Project | null;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  selectProject: (project: Project | null) => void;

  // Templates
  templates: Template[];
  selectedTemplate: Template | null;
  setTemplates: (templates: Template[]) => void;
  selectTemplate: (template: Template | null) => void;

  // Calendar Events
  events: CalendarEvent[];
  addEvent: (event: CalendarEvent) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;

  // UI State
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  activeView: 'home' | 'projects' | 'templates' | 'calendar' | 'editor' | 'video' | 'photo' | 'settings';
  setActiveView: (view: 'home' | 'projects' | 'templates' | 'calendar' | 'editor' | 'video' | 'photo' | 'settings') => void;

  // Search & Filters
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeFilters: Record<string, any>;
  setActiveFilters: (filters: Record<string, any>) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // User
  user: userStorage.get(),
  setUser: (user) => {
    userStorage.set(user);
    set({ user });
  },

  // Projects
  projects: projectStorage.get(),
  selectedProject: null,
  addProject: (project) => {
    projectStorage.add(project);
    set((state) => ({
      projects: [...state.projects, project]
    }));
  },
  updateProject: (id, updates) => {
    projectStorage.update(id, updates);
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    }));
  },
  deleteProject: (id) => {
    projectStorage.delete(id);
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
      selectedProject: state.selectedProject?.id === id ? null : state.selectedProject,
    }));
  },
  selectProject: (project) => set({ selectedProject: project }),

  // Templates
  templates: [],
  selectedTemplate: null,
  setTemplates: (templates) => set({ templates }),
  selectTemplate: (template) => set({ selectedTemplate: template }),

  // Calendar Events
  events: eventStorage.get(),
  addEvent: (event) => {
    eventStorage.add(event);
    set((state) => ({
      events: [...state.events, event]
    }));
  },
  updateEvent: (id, updates) => {
    eventStorage.update(id, updates);
    set((state) => ({
      events: state.events.map((e) =>
        e.id === id ? { ...e, ...updates } : e
      ),
    }));
  },
  deleteEvent: (id) => {
    eventStorage.delete(id);
    set((state) => ({
      events: state.events.filter((e) => e.id !== id),
    }));
  },

  // UI State
  sidebarOpen: settingsStorage.get('sidebarOpen', true),
  toggleSidebar: () => {
    const newState = !get().sidebarOpen;
    settingsStorage.set('sidebarOpen', newState);
    set({ sidebarOpen: newState });
  },
  activeView: 'home',
  setActiveView: (view) => set({ activeView: view }),

  // Search & Filters
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  activeFilters: {},
  setActiveFilters: (filters) => set({ activeFilters: filters }),
}));