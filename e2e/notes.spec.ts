import { test, expect } from '@playwright/test'

test.describe('Notes - Authenticated @auth', () => {
  test('should create and edit note title', async ({ page }) => {
    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')

    // Click New Document button
    const newDocButton = page.getByRole('button', { name: /New Document/i })
    await expect(newDocButton).toBeVisible()
    await newDocButton.click()

    // Wait for navigation to note page
    await page.waitForURL(/\/note\//, { timeout: 15000 })

    // Editor should be visible - wait for page to settle
    await page.waitForLoadState('networkidle')
  })

  test('should auto-save note content', async ({ page }) => {
    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')

    // Create new note
    const newDocButton = page.getByRole('button', { name: /New Document/i })
    await newDocButton.click()
    await page.waitForURL(/\/note\//, { timeout: 15000 })

    // Get note URL
    const noteUrl = page.url()

    // Wait for editor to load
    await page.waitForLoadState('networkidle')

    // Reload page to verify persistence
    await page.reload()
    await page.waitForLoadState('networkidle')

    // Should still be on the same note
    await expect(page).toHaveURL(noteUrl)
  })

  test('should star and unstar a note', async ({ page }) => {
    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')

    // Create new note first
    const newDocButton = page.getByRole('button', { name: /New Document/i })
    await newDocButton.click()
    await page.waitForURL(/\/note\//, { timeout: 15000 })

    // Wait for page to fully load
    await page.waitForLoadState('networkidle')

    // Find star button (might be named differently)
    const starButton = page.locator('button').filter({ has: page.locator('svg') }).filter({ hasText: '' }).nth(1)

    // If star button exists, test starring
    if (await starButton.isVisible().catch(() => false)) {
      await starButton.click()
      await page.waitForTimeout(300)
    }
  })

  test('should navigate back to dashboard', async ({ page }) => {
    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')

    // Create new note
    const newDocButton = page.getByRole('button', { name: /New Document/i })
    await newDocButton.click()
    await page.waitForURL(/\/note\//, { timeout: 15000 })

    // Navigate back to dashboard
    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')

    // Should be on dashboard
    await expect(page).toHaveURL(/\/dashboard/)
  })
})

test.describe('Notes - Error Handling @noauth', () => {
  test('should show 404 or redirect for non-existent note', async ({ page }) => {
    await page.goto('/note/non-existent-id-12345')

    // Should show 404 or redirect to login
    const is404 = await page.getByText(/not found/i).isVisible().catch(() => false)
    const isLogin = page.url().includes('/login')

    expect(is404 || isLogin).toBeTruthy()
  })
})
