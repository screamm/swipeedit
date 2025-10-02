// Test setup and configuration

import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';
import { beforeAll, afterEach, afterAll, vi } from 'vitest';

// Configure testing library
configure({ testIdAttribute: 'data-testid' });

// Mock environment variables
process.env.REACT_APP_API_URL = 'https://api.test.swipeedit.com';
process.env.REACT_APP_VERSION = '1.0.0-test';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// Mock sessionStorage
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock
});

// Mock IntersectionObserver
const mockIntersectionObserver = vi.fn();
mockIntersectionObserver.mockReturnValue({
  observe: () => null,
  unobserve: () => null,
  disconnect: () => null
});
window.IntersectionObserver = mockIntersectionObserver;

// Mock ResizeObserver
window.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock Fabric.js canvas
vi.mock('fabric', () => ({
  Canvas: vi.fn(() => ({
    setWidth: vi.fn(),
    setHeight: vi.fn(),
    renderAll: vi.fn(),
    dispose: vi.fn(),
    add: vi.fn(),
    remove: vi.fn(),
    clear: vi.fn(),
    toJSON: vi.fn(() => ({})),
    loadFromJSON: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  })),
  Rect: vi.fn(),
  Circle: vi.fn(),
  Text: vi.fn(),
  Image: vi.fn(),
}));

// Mock Web APIs
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock Clipboard API
Object.defineProperty(navigator, 'clipboard', {
  value: {
    writeText: vi.fn().mockResolvedValue(undefined),
    readText: vi.fn().mockResolvedValue(''),
  },
});

// Mock Permissions API
Object.defineProperty(navigator, 'permissions', {
  value: {
    query: vi.fn().mockResolvedValue({ state: 'granted' }),
  },
});

// Mock URL.createObjectURL
Object.defineProperty(URL, 'createObjectURL', {
  value: vi.fn(() => 'mock-object-url'),
});

// Global test utilities
export const mockUser = {
  id: 'test-user-id',
  name: 'Test User',
  email: 'test@example.com',
  plan: 'pro',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const mockProject = {
  id: 'test-project-id',
  title: 'Test Project',
  thumbnail: '/test-thumbnail.jpg',
  type: 'instagram-post',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  data: {},
  tags: ['test'],
  isFavorite: false,
  isArchived: false,
  version: 1,
};

export const mockApiResponse = <T>(data: T) => ({
  data,
  success: true,
  message: 'Success',
  timestamp: new Date().toISOString(),
  requestId: 'test-request-id',
});

// Clean up after each test
afterEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});

// Global setup
beforeAll(() => {
  // Silence console errors in tests unless explicitly testing them
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterAll(() => {
  vi.restoreAllMocks();
});

export default {
  mockUser,
  mockProject,
  mockApiResponse,
};