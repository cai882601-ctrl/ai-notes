import { test, expect } from '@playwright/test'

test.describe('Dashboard - UI Elements @noauth', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard')
  })

  test('login page should have proper structure', async ({ page }) => {
    // Since we're not authenticated, we should be on login page
    await expect(page).toHaveURL(/\/login/)
    await expect(page.locator('body')).toBeVisible()
  })
})

test.describe('Dashboard - Authenticated @auth', () => {
  test('should display sidebar with navigation', async ({ page }) => {
    await page.goto('/dashboard')

    // Should stay on dashboard (not redirect to login)
    await expect(page).toHaveURL(/\/dashboard/)

    // Check sidebar navigation items (use aside context)
    const sidebar = page.locator('aside')
    await expect(sidebar.getByText(/All Docs/i)).toBeVisible()
    await expect(sidebar.getByText(/Tasks/i)).toBeVisible()
    await expect(sidebar.getByText(/Calendar/i)).toBeVisible()
  })

  test('should have New Document button', async ({ page }) => {
    await page.goto('/dashboard')

    const newDocButton = page.getByRole('button', { name: /New Document/i })
    await expect(newDocButton).toBeVisible()
  })

  test('should show starred section in sidebar', async ({ page }) => {
    await page.goto('/dashboard')
    const sidebar = page.locator('aside')
    await expect(sidebar.getByText(/Starred/i).first()).toBeVisible()
  })

  test('should show folders section in sidebar', async ({ page }) => {
    await page.goto('/dashboard')
    const sidebar = page.locator('aside')
    await expect(sidebar.getByText(/Folders/i).first()).toBeVisible()
  })

  test('should show tags section in sidebar', async ({ page }) => {
    await page.goto('/dashboard')
    const sidebar = page.locator('aside')
    await expect(sidebar.getByText(/Tags/i).first()).toBeVisible()
  })

  test('should toggle sidebar sections', async ({ page }) => {
    await page.goto('/dashboard')

    // Click on Starred section header to collapse
    const sidebar = page.locator('aside')
    const starredHeader = sidebar.getByText(/Starred/i).first()
    await starredHeader.click()

    // Wait for animation
    await page.waitForTimeout(300)
  })

  test('should display mobile sidebar on small screens', async ({ page }) => {
    // Set mobile viewport first
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/dashboard')

    // Wait for page to fully load
    await page.waitForLoadState('networkidle')

    // Mobile menu button should be visible (hamburger icon with aria-label)
    const menuButton = page.getByRole('button', { name: /Open navigation menu/i })
    await expect(menuButton).toBeVisible({ timeout: 10000 })

    // Click to open mobile sidebar
    await menuButton.click()

    // Wait for Sheet to open (animation duration is 500ms)
    const sheetContent = page.locator('[data-slot="sheet-content"]')
    await expect(sheetContent).toBeVisible({ timeout: 5000 })

    // Sidebar content should be visible in drawer
    await expect(sheetContent.getByText(/All Docs/i).first()).toBeVisible({ timeout: 5000 })
  })

  test('should navigate to settings from sidebar', async ({ page }) => {
    await page.goto('/dashboard')

    // Find and click settings link
    await page.getByRole('link', { name: /Settings/i }).click()
    await expect(page).toHaveURL(/\/settings/)
  })

  test('should create a new note', async ({ page }) => {
    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')

    // Click New Document button
    const newDocButton = page.getByRole('button', { name: /New Document/i })
    await expect(newDocButton).toBeVisible()
    await newDocButton.click()

    // Wait for navigation to complete
    await page.waitForURL(/\/note\//, { timeout: 15000 })
  })
})
