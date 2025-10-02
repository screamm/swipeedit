// E2E tests for authentication flow

import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display login form when not authenticated', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /logga in/i })).toBeVisible();
    await expect(page.getByLabel(/e-post/i)).toBeVisible();
    await expect(page.getByLabel(/lösenord/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /logga in/i })).toBeVisible();
  });

  test('should show validation errors for empty form', async ({ page }) => {
    await page.getByRole('button', { name: /logga in/i }).click();

    await expect(page.getByText(/e-post krävs/i)).toBeVisible();
    await expect(page.getByText(/lösenord krävs/i)).toBeVisible();
  });

  test('should validate email format', async ({ page }) => {
    await page.getByLabel(/e-post/i).fill('invalid-email');
    await page.getByLabel(/lösenord/i).fill('password123');
    await page.getByRole('button', { name: /logga in/i }).click();

    await expect(page.getByText(/ogiltig e-postadress/i)).toBeVisible();
  });

  test('should login successfully with demo account', async ({ page }) => {
    await page.getByRole('button', { name: /använd demokonto/i }).click();

    // Wait for login to complete and redirect to dashboard
    await expect(page.getByText(/välkommen/i)).toBeVisible();
    await expect(page.url()).toContain('/dashboard');
  });

  test('should login with valid credentials', async ({ page }) => {
    await page.getByLabel(/e-post/i).fill('demo@swipeedit.se');
    await page.getByLabel(/lösenord/i).fill('demo123');
    await page.getByRole('button', { name: /logga in/i }).click();

    // Wait for login to complete
    await expect(page.getByText(/loggar in/i)).toBeVisible();
    await expect(page.getByText(/välkommen/i)).toBeVisible();
    await expect(page.url()).toContain('/dashboard');
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.getByLabel(/e-post/i).fill('invalid@example.com');
    await page.getByLabel(/lösenord/i).fill('wrongpassword');
    await page.getByRole('button', { name: /logga in/i }).click();

    await expect(page.getByText(/felaktigt användarnamn eller lösenord/i)).toBeVisible();
  });

  test('should toggle password visibility', async ({ page }) => {
    const passwordInput = page.getByLabel(/lösenord/i);
    const toggleButton = page.getByRole('button', { name: /visa lösenord/i });

    await expect(passwordInput).toHaveAttribute('type', 'password');

    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'text');

    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('should navigate to register page', async ({ page }) => {
    await page.getByText(/registrera här/i).click();
    await expect(page.url()).toContain('/register');
    await expect(page.getByRole('heading', { name: /skapa konto/i })).toBeVisible();
  });

  test('should navigate to forgot password page', async ({ page }) => {
    await page.getByText(/glömt lösenord/i).click();
    await expect(page.url()).toContain('/forgot-password');
  });

  test('should register new user successfully', async ({ page }) => {
    await page.getByText(/registrera här/i).click();

    await page.getByLabel(/namn/i).fill('Test User');
    await page.getByLabel(/e-post/i).fill('test@example.com');
    await page.getByLabel(/lösenord/i).fill('StrongPassword123!');
    await page.getByLabel(/bekräfta lösenord/i).fill('StrongPassword123!');

    await page.getByRole('checkbox', { name: /acceptera villkor/i }).check();
    await page.getByRole('button', { name: /skapa konto/i }).click();

    await expect(page.getByText(/välkommen/i)).toBeVisible();
    await expect(page.url()).toContain('/dashboard');
  });

  test('should logout successfully', async ({ page }) => {
    // Login first
    await page.getByRole('button', { name: /använd demokonto/i }).click();
    await expect(page.getByText(/välkommen/i)).toBeVisible();

    // Logout
    await page.getByRole('button', { name: /profil/i }).click();
    await page.getByRole('menuitem', { name: /logga ut/i }).click();

    await expect(page.getByRole('heading', { name: /logga in/i })).toBeVisible();
    await expect(page.url()).toContain('/login');
  });

  test('should persist authentication across page reloads', async ({ page }) => {
    // Login
    await page.getByRole('button', { name: /använd demokonto/i }).click();
    await expect(page.getByText(/välkommen/i)).toBeVisible();

    // Reload page
    await page.reload();

    // Should still be authenticated
    await expect(page.getByText(/välkommen/i)).toBeVisible();
    await expect(page.url()).toContain('/dashboard');
  });

  test('should redirect unauthenticated users to login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.url()).toContain('/login');
    await expect(page.getByRole('heading', { name: /logga in/i })).toBeVisible();
  });

  test('should handle session expiry gracefully', async ({ page, context }) => {
    // Login
    await page.getByRole('button', { name: /använd demokonto/i }).click();
    await expect(page.getByText(/välkommen/i)).toBeVisible();

    // Clear storage to simulate session expiry
    await context.clearCookies();
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    // Try to access protected route
    await page.goto('/dashboard');
    await expect(page.url()).toContain('/login');
  });

  test('should be accessible with keyboard navigation', async ({ page }) => {
    // Tab through form elements
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/e-post/i)).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/lösenord/i)).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /visa lösenord/i })).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /logga in/i })).toBeFocused();

    // Submit form with Enter
    await page.getByLabel(/e-post/i).fill('demo@swipeedit.se');
    await page.getByLabel(/lösenord/i).fill('demo123');
    await page.keyboard.press('Enter');

    await expect(page.getByText(/välkommen/i)).toBeVisible();
  });
});

test.describe('Registration Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register');
  });

  test('should validate password strength', async ({ page }) => {
    await page.getByLabel(/lösenord/i).fill('weak');
    await page.getByRole('button', { name: /skapa konto/i }).click();

    await expect(page.getByText(/lösenordet måste vara minst 8 tecken/i)).toBeVisible();
    await expect(page.getByText(/lösenordet måste innehålla minst en stor bokstav/i)).toBeVisible();
    await expect(page.getByText(/lösenordet måste innehålla minst en siffra/i)).toBeVisible();
  });

  test('should validate password confirmation', async ({ page }) => {
    await page.getByLabel(/lösenord/i).fill('StrongPassword123!');
    await page.getByLabel(/bekräfta lösenord/i).fill('DifferentPassword123!');
    await page.getByRole('button', { name: /skapa konto/i }).click();

    await expect(page.getByText(/lösenorden matchar inte/i)).toBeVisible();
  });

  test('should require terms acceptance', async ({ page }) => {
    await page.getByLabel(/namn/i).fill('Test User');
    await page.getByLabel(/e-post/i).fill('test@example.com');
    await page.getByLabel(/lösenord/i).fill('StrongPassword123!');
    await page.getByLabel(/bekräfta lösenord/i).fill('StrongPassword123!');

    await page.getByRole('button', { name: /skapa konto/i }).click();

    await expect(page.getByText(/du måste acceptera villkoren/i)).toBeVisible();
  });

  test('should show error for duplicate email', async ({ page }) => {
    await page.getByLabel(/namn/i).fill('Test User');
    await page.getByLabel(/e-post/i).fill('demo@swipeedit.se'); // Existing user
    await page.getByLabel(/lösenord/i).fill('StrongPassword123!');
    await page.getByLabel(/bekräfta lösenord/i).fill('StrongPassword123!');

    await page.getByRole('checkbox', { name: /acceptera villkor/i }).check();
    await page.getByRole('button', { name: /skapa konto/i }).click();

    await expect(page.getByText(/e-postadressen används redan/i)).toBeVisible();
  });
});