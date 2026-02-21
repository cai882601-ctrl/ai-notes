import { test, expect } from '@playwright/test'

test.describe('Authentication @noauth', () => {
  test('should display login page', async ({ page }) => {
    await page.goto('/login')

    // Check page title
    await expect(page).toHaveTitle(/AI Notes/)

    // Check login form elements
    await expect(page.getByText(/Sign in/i).first()).toBeVisible()
  })

  test('should have OAuth provider buttons', async ({ page }) => {
    await page.goto('/login')

    // Check for OAuth buttons (Google, GitHub, etc.)
    const googleButton = page.getByRole('button', { name: /Google/i })
    const githubButton = page.getByRole('button', { name: /GitHub/i })

    // At least one OAuth provider should be available
    const hasGoogle = await googleButton.isVisible().catch(() => false)
    const hasGithub = await githubButton.isVisible().catch(() => false)

    expect(hasGoogle || hasGithub).toBeTruthy()
  })

  test('should redirect unauthenticated users from dashboard to login', async ({ page }) => {
    // Try to access protected route without auth
    await page.goto('/dashboard')

    // Should be redirected to login
    await expect(page).toHaveURL(/\/login/)
  })

  test('should redirect unauthenticated users from note page to login', async ({ page }) => {
    // Try to access a note without auth
    await page.goto('/note/some-id')

    // Should be redirected to login
    await expect(page).toHaveURL(/\/login/)
  })

  test('should allow access to settings page (auth check happens client-side)', async ({ page }) => {
    // Settings page loads but shows empty user data for unauthenticated users
    await page.goto('/settings')

    // Page should load (client-side auth will handle redirect if needed)
    await expect(page).toHaveURL(/\/settings/)
    await expect(page.getByText(/Settings/i).first()).toBeVisible()
  })

  test('should have back to home link on login page', async ({ page }) => {
    await page.goto('/login')

    // Should have a "Back to Home" link
    const homeLink = page.getByRole('link', { name: /Back to Home/i })
    await expect(homeLink).toBeVisible()
    await expect(homeLink).toHaveAttribute('href', '/')
  })
})

test.describe('Authentication - Authenticated User @auth', () => {
  test('should show user avatar when authenticated', async ({ page }) => {
    await page.goto('/dashboard')

    // Should stay on dashboard (authenticated)
    await expect(page).toHaveURL(/\/dashboard/)

    // Check for user avatar in header
    const avatar = page.locator('[class*="avatar"]').first()
    await expect(avatar).toBeVisible()
  })

  test('should be able to access user menu', async ({ page }) => {
    await page.goto('/dashboard')

    // Find avatar button and click to open menu
    const avatarButton = page.getByRole('button').filter({ has: page.locator('[class*="avatar"]') }).first()
    await avatarButton.click()

    // Menu should show options (use specific menu item role)
    await expect(page.getByRole('menuitem', { name: /Dashboard/i })).toBeVisible()
    await expect(page.getByRole('menuitem', { name: /Settings/i })).toBeVisible()
    await expect(page.getByRole('menuitem', { name: /Log out/i })).toBeVisible()
  })
})
