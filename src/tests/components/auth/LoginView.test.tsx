// Unit tests for LoginView component

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@/tests/utils/test-utils';
import { LoginView } from '@/components/auth/LoginView';
import { mockFetchSuccess, mockFetchError, fillForm, submitForm } from '@/tests/utils/test-utils';

// Mock the AuthContext
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: vi.fn(() => ({
    login: vi.fn(),
    isLoading: false,
    user: null,
  })),
}));

describe('LoginView', () => {
  const mockLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    const { useAuth } = require('@/contexts/AuthContext');
    useAuth.mockReturnValue({
      login: mockLogin,
      isLoading: false,
      user: null,
    });
  });

  it('renders login form with all required fields', () => {
    render(<LoginView />);

    expect(screen.getByRole('heading', { name: /logga in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/e-post/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/lösenord/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /logga in/i })).toBeInTheDocument();
  });

  it('displays demo account information', () => {
    render(<LoginView />);

    expect(screen.getByText(/demokonto/i)).toBeInTheDocument();
    expect(screen.getByText('demo@swipeedit.se')).toBeInTheDocument();
    expect(screen.getByText('demo123')).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    const { user } = render(<LoginView />);

    const submitButton = screen.getByRole('button', { name: /logga in/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/e-post krävs/i)).toBeInTheDocument();
      expect(screen.getByText(/lösenord krävs/i)).toBeInTheDocument();
    });

    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('validates email format', async () => {
    const { user } = render(<LoginView />);

    await fillForm({
      email: 'invalid-email',
      password: 'password123',
    });

    await submitForm();

    await waitFor(() => {
      expect(screen.getByText(/ogiltig e-postadress/i)).toBeInTheDocument();
    });

    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('submits form with valid data', async () => {
    mockLogin.mockResolvedValue(true);
    const { user } = render(<LoginView />);

    await fillForm({
      email: 'test@example.com',
      password: 'password123',
    });

    await submitForm();

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('shows loading state during login', async () => {
    const { useAuth } = require('@/contexts/AuthContext');
    useAuth.mockReturnValue({
      login: mockLogin.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(true), 1000))),
      isLoading: true,
      user: null,
    });

    const { user } = render(<LoginView />);

    await fillForm({
      email: 'test@example.com',
      password: 'password123',
    });

    await submitForm();

    expect(screen.getByText(/loggar in/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /loggar in/i })).toBeDisabled();
  });

  it('handles login failure', async () => {
    mockLogin.mockResolvedValue(false);
    const { user } = render(<LoginView />);

    await fillForm({
      email: 'test@example.com',
      password: 'wrongpassword',
    });

    await submitForm();

    await waitFor(() => {
      expect(screen.getByText(/felaktigt användarnamn eller lösenord/i)).toBeInTheDocument();
    });
  });

  it('toggles password visibility', async () => {
    const { user } = render(<LoginView />);

    const passwordInput = screen.getByLabelText(/lösenord/i);
    const toggleButton = screen.getByRole('button', { name: /visa lösenord/i });

    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(toggleButton);
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(toggleButton);
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('allows using demo account', async () => {
    mockLogin.mockResolvedValue(true);
    const { user } = render(<LoginView />);

    const demoButton = screen.getByRole('button', { name: /använd demokonto/i });
    await user.click(demoButton);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('demo@swipeedit.se', 'demo123');
    });
  });

  it('has accessible form labels and structure', () => {
    render(<LoginView />);

    const emailInput = screen.getByLabelText(/e-post/i);
    const passwordInput = screen.getByLabelText(/lösenord/i);

    expect(emailInput).toHaveAttribute('type', 'email');
    expect(emailInput).toHaveAttribute('required');
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(passwordInput).toHaveAttribute('required');
  });

  it('prevents form submission during loading', async () => {
    const { useAuth } = require('@/contexts/AuthContext');
    useAuth.mockReturnValue({
      login: mockLogin,
      isLoading: true,
      user: null,
    });

    const { user } = render(<LoginView />);

    await fillForm({
      email: 'test@example.com',
      password: 'password123',
    });

    const submitButton = screen.getByRole('button', { name: /loggar in/i });
    expect(submitButton).toBeDisabled();

    await user.click(submitButton);
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('shows forgot password link', () => {
    render(<LoginView />);

    const forgotLink = screen.getByText(/glömt lösenord/i);
    expect(forgotLink).toBeInTheDocument();
    expect(forgotLink.closest('a')).toHaveAttribute('href', '/forgot-password');
  });

  it('shows register link', () => {
    render(<LoginView />);

    const registerText = screen.getByText(/har du inget konto/i);
    const registerLink = screen.getByText(/registrera här/i);

    expect(registerText).toBeInTheDocument();
    expect(registerLink).toBeInTheDocument();
    expect(registerLink.closest('a')).toHaveAttribute('href', '/register');
  });
});