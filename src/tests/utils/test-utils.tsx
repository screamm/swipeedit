// Testing utilities and custom render functions

import React, { ReactElement } from 'react';
import { render, RenderOptions, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { mockUser, mockApiResponse } from '../setup';

// Custom render function with providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialEntries?: string[];
  user?: any;
  preloadedState?: any;
}

function AllTheProviders({ children, user = null }: { children: React.ReactNode; user?: any }) {
  return (
    <BrowserRouter>
      <AuthProvider>
        {children}
      </AuthProvider>
    </BrowserRouter>
  );
}

const customRender = (
  ui: ReactElement,
  options: CustomRenderOptions = {}
): ReturnType<typeof render> & {
  user: ReturnType<typeof userEvent.setup>;
} => {
  const { user: testUser, ...renderOptions } = options;

  const result = render(ui, {
    wrapper: ({ children }) => (
      <AllTheProviders user={testUser}>
        {children}
      </AllTheProviders>
    ),
    ...renderOptions,
  });

  return {
    ...result,
    user: userEvent.setup(),
  };
};

// Re-export everything from testing library
export * from '@testing-library/react';
export { customRender as render };

// Custom matchers and utilities
export const expectElementToBeInDocument = (element: HTMLElement) => {
  expect(element).toBeInTheDocument();
};

export const expectElementToHaveClass = (element: HTMLElement, className: string) => {
  expect(element).toHaveClass(className);
};

export const expectElementToBeVisible = (element: HTMLElement) => {
  expect(element).toBeVisible();
};

// Mock API responses
export const mockApiSuccess = <T>(data: T) => {
  return mockApiResponse(data);
};

export const mockApiError = (message = 'API Error', code = 500) => {
  const error = new Error(message);
  (error as any).status = code;
  return Promise.reject(error);
};

// Form testing utilities
export const fillForm = async (formData: Record<string, string>) => {
  const user = userEvent.setup();

  for (const [field, value] of Object.entries(formData)) {
    const input = screen.getByLabelText(new RegExp(field, 'i')) ||
                   screen.getByRole('textbox', { name: new RegExp(field, 'i') }) ||
                   screen.getByTestId(field);

    await user.clear(input);
    await user.type(input, value);
  }
};

export const submitForm = async (submitButtonText = /submit|save|create/i) => {
  const user = userEvent.setup();
  const submitButton = screen.getByRole('button', { name: submitButtonText });
  await user.click(submitButton);
};

// File upload testing utility
export const createMockFile = (name = 'test.png', type = 'image/png', size = 1024) => {
  const file = new File(['test content'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

export const uploadFile = async (input: HTMLInputElement, files: File[]) => {
  const user = userEvent.setup();
  await user.upload(input, files);
};

// Async testing utilities
export const waitForLoadingToFinish = async () => {
  await waitFor(() => {
    expect(screen.queryByText(/loading|laddar/i)).not.toBeInTheDocument();
  });
};

export const waitForErrorToShow = async (errorMessage?: string) => {
  await waitFor(() => {
    if (errorMessage) {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    } else {
      expect(screen.getByText(/error|fel/i)).toBeInTheDocument();
    }
  });
};

// Mock authentication states
export const mockAuthenticatedUser = () => {
  vi.mocked(localStorage.getItem).mockImplementation((key) => {
    if (key === 'swipeedit_user') {
      return JSON.stringify(mockUser);
    }
    return null;
  });
};

export const mockUnauthenticatedUser = () => {
  vi.mocked(localStorage.getItem).mockReturnValue(null);
};

// Mock fetch responses
export const mockFetchSuccess = <T>(data: T) => {
  vi.mocked(global.fetch).mockResolvedValueOnce({
    ok: true,
    status: 200,
    json: async () => mockApiSuccess(data),
    headers: new Headers(),
    redirected: false,
    statusText: 'OK',
    type: 'default',
    url: '',
    clone: vi.fn(),
    body: null,
    bodyUsed: false,
    arrayBuffer: vi.fn(),
    blob: vi.fn(),
    formData: vi.fn(),
    text: vi.fn(),
  } as Response);
};

export const mockFetchError = (status = 500, message = 'Internal Server Error') => {
  vi.mocked(global.fetch).mockResolvedValueOnce({
    ok: false,
    status,
    statusText: message,
    json: async () => ({ error: message }),
    headers: new Headers(),
    redirected: false,
    type: 'default',
    url: '',
    clone: vi.fn(),
    body: null,
    bodyUsed: false,
    arrayBuffer: vi.fn(),
    blob: vi.fn(),
    formData: vi.fn(),
    text: vi.fn(),
  } as Response);
};

// Component testing utilities
export const renderWithAuth = (component: ReactElement, user = mockUser) => {
  mockAuthenticatedUser();
  return render(component);
};

export const renderWithoutAuth = (component: ReactElement) => {
  mockUnauthenticatedUser();
  return render(component);
};

// Snapshot testing utility
export const expectToMatchSnapshot = (component: ReactElement, name?: string) => {
  const { container } = render(component);
  expect(container.firstChild).toMatchSnapshot(name);
};

// Accessibility testing utilities
export const expectToBeAccessible = async (component: ReactElement) => {
  const { container } = render(component);

  // Check for basic accessibility attributes
  const buttons = container.querySelectorAll('button');
  buttons.forEach(button => {
    expect(button).toHaveAttribute('type');
  });

  const inputs = container.querySelectorAll('input');
  inputs.forEach(input => {
    if (input.type !== 'hidden') {
      expect(input).toHaveAttribute('aria-label', expect.any(String));
    }
  });

  const images = container.querySelectorAll('img');
  images.forEach(img => {
    expect(img).toHaveAttribute('alt');
  });
};

// Custom hooks testing utility
export const renderHook = <T,>(hook: () => T): { result: { current: T }; rerender: () => void } => {
  let result: T;
  let rerenderCount = 0;

  const TestComponent = () => {
    result = hook();
    return null;
  };

  const { rerender: rerenderComponent } = render(<TestComponent />);

  const rerender = () => {
    rerenderCount++;
    rerenderComponent(<TestComponent key={rerenderCount} />);
  };

  return {
    result: { get current() { return result; } },
    rerender,
  };
};

// Performance testing utilities
export const measureRenderTime = (component: ReactElement): number => {
  const start = performance.now();
  render(component);
  const end = performance.now();
  return end - start;
};

export const expectRenderTimeToBeUnder = (component: ReactElement, maxTime: number) => {
  const renderTime = measureRenderTime(component);
  expect(renderTime).toBeLessThan(maxTime);
};

// Mock data generators
export const generateMockProjects = (count: number) => {
  return Array.from({ length: count }, (_, index) => ({
    id: `project-${index}`,
    title: `Test Project ${index + 1}`,
    thumbnail: `/thumbnail-${index}.jpg`,
    type: 'instagram-post',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    data: {},
    tags: [`tag-${index}`],
    isFavorite: index % 2 === 0,
    isArchived: false,
    version: 1,
  }));
};

export const generateMockTemplates = (count: number) => {
  return Array.from({ length: count }, (_, index) => ({
    id: `template-${index}`,
    title: `Test Template ${index + 1}`,
    description: `Description for template ${index + 1}`,
    thumbnail: `/template-thumbnail-${index}.jpg`,
    category: {
      id: `category-${index % 3}`,
      name: `Category ${index % 3 + 1}`,
    },
    tags: [`template-tag-${index}`],
    isPremium: index % 3 === 0,
    isOfficial: index % 4 === 0,
    dimensions: { width: 1080, height: 1080 },
    previewImages: [`/preview-${index}.jpg`],
    usageCount: Math.floor(Math.random() * 1000),
    rating: Math.random() * 5,
  }));
};

// Debug utilities
export const debugRender = (component: ReactElement) => {
  const result = render(component);
  screen.debug();
  return result;
};

export const logTestInfo = (testName: string, ...args: any[]) => {
  if (process.env.NODE_ENV === 'test' && process.env.VITEST_LOG_LEVEL === 'debug') {
    console.log(`[TEST: ${testName}]`, ...args);
  }
};