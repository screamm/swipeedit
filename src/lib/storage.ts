import { Project, CalendarEvent, User } from '@/types';

const STORAGE_KEYS = {
  PROJECTS: 'swipeedit_projects',
  EVENTS: 'swipeedit_events',
  USER: 'swipeedit_user',
  SETTINGS: 'swipeedit_settings'
} as const;

// Project storage
export const projectStorage = {
  get: (): Project[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      if (!stored) return [];

      const projects = JSON.parse(stored);
      // Convert date strings back to Date objects
      return projects.map((project: any) => ({
        ...project,
        createdAt: new Date(project.createdAt),
        updatedAt: new Date(project.updatedAt),
        socialPost: project.socialPost ? {
          ...project.socialPost,
          scheduledDate: project.socialPost.scheduledDate
            ? new Date(project.socialPost.scheduledDate)
            : undefined,
          publishedDate: project.socialPost.publishedDate
            ? new Date(project.socialPost.publishedDate)
            : undefined,
        } : undefined
      }));
    } catch (error) {
      console.error('Error loading projects from localStorage:', error);
      return [];
    }
  },

  set: (projects: Project[]): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    } catch (error) {
      console.error('Error saving projects to localStorage:', error);
    }
  },

  add: (project: Project): void => {
    const projects = projectStorage.get();
    projects.push(project);
    projectStorage.set(projects);
  },

  update: (id: string, updates: Partial<Project>): void => {
    const projects = projectStorage.get();
    const index = projects.findIndex(p => p.id === id);
    if (index !== -1) {
      projects[index] = { ...projects[index], ...updates, updatedAt: new Date() };
      projectStorage.set(projects);
    }
  },

  delete: (id: string): void => {
    const projects = projectStorage.get().filter(p => p.id !== id);
    projectStorage.set(projects);
  }
};

// Calendar events storage
export const eventStorage = {
  get: (): CalendarEvent[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.EVENTS);
      if (!stored) return [];

      const events = JSON.parse(stored);
      return events.map((event: any) => ({
        ...event,
        date: new Date(event.date)
      }));
    } catch (error) {
      console.error('Error loading events from localStorage:', error);
      return [];
    }
  },

  set: (events: CalendarEvent[]): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
    } catch (error) {
      console.error('Error saving events to localStorage:', error);
    }
  },

  add: (event: CalendarEvent): void => {
    const events = eventStorage.get();
    events.push(event);
    eventStorage.set(events);
  },

  update: (id: string, updates: Partial<CalendarEvent>): void => {
    const events = eventStorage.get();
    const index = events.findIndex(e => e.id === id);
    if (index !== -1) {
      events[index] = { ...events[index], ...updates };
      eventStorage.set(events);
    }
  },

  delete: (id: string): void => {
    const events = eventStorage.get().filter(e => e.id !== id);
    eventStorage.set(events);
  }
};

// User storage
export const userStorage = {
  get: (): User | null => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USER);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Error loading user from localStorage:', error);
      return null;
    }
  },

  set: (user: User | null): void => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch (error) {
      console.error('Error saving user to localStorage:', error);
    }
  }
};

// Settings storage
export const settingsStorage = {
  get: (key: string, defaultValue: any = null) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      const settings = stored ? JSON.parse(stored) : {};
      return settings[key] !== undefined ? settings[key] : defaultValue;
    } catch (error) {
      console.error('Error loading settings from localStorage:', error);
      return defaultValue;
    }
  },

  set: (key: string, value: any): void => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      const settings = stored ? JSON.parse(stored) : {};
      settings[key] = value;
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings to localStorage:', error);
    }
  },

  remove: (key: string): void => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      const settings = stored ? JSON.parse(stored) : {};
      delete settings[key];
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error removing setting from localStorage:', error);
    }
  }
};

// Clear all app data
export const clearAllData = (): void => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
};

// Export storage quota info
export const getStorageInfo = () => {
  if (!navigator.storage || !navigator.storage.estimate) {
    return { quota: 'Unknown', usage: 'Unknown' };
  }

  return navigator.storage.estimate().then(estimate => ({
    quota: estimate.quota ? `${(estimate.quota / 1024 / 1024).toFixed(2)} MB` : 'Unknown',
    usage: estimate.usage ? `${(estimate.usage / 1024 / 1024).toFixed(2)} MB` : 'Unknown'
  }));
};