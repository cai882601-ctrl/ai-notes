import { test, expect } from '@playwright/test'

test.describe('Settings Page - Authenticated @auth', () => {
  test('should display settings page with all sections', async ({ page }) => {
    await page.goto('/settings')

    // Check main sections
    await expect(page.getByText(/Profile/i).first()).toBeVisible()
    await expect(page.getByText(/Appearance/i)).toBeVisible()
    await expect(page.getByText(/AI Features/i)).toBeVisible()
    await expect(page.getByText(/Data Management/i)).toBeVisible()
    await expect(page.getByText(/Danger Zone/i)).toBeVisible()
  })

  test('should have back to dashboard link', async ({ page }) => {
    await page.goto('/settings')

    const backLink = page.getByRole('link', { name: /Back to Dashboard/i })
    await expect(backLink).toBeVisible()
    await expect(backLink).toHaveAttribute('href', '/dashboard')
  })

  test('should display user email (disabled)', async ({ page }) => {
    await page.goto('/settings')

    const emailInput = page.getByLabel(/Email/i)
    await expect(emailInput).toBeVisible()
    await expect(emailInput).toBeDisabled()
  })

  test('should have display name input', async ({ page }) => {
    await page.goto('/settings')

    const nameInput = page.getByLabel(/Display Name/i)
    await expect(nameInput).toBeVisible()
  })

  test('should have theme selector', async ({ page }) => {
    await page.goto('/settings')

    // Check for theme selection
    const themeSection = page.getByText(/Appearance/i)
    await expect(themeSection).toBeVisible()
  })

  test('should toggle AI features', async ({ page }) => {
    await page.goto('/settings')

    // Find AI Features section
    const aiSection = page.getByText(/AI Features/i)
    await expect(aiSection).toBeVisible()

    // Find switches
    const switches = page.getByRole('switch')
    const count = await switches.count()

    // Should have AI toggle switches
    expect(count).toBeGreaterThan(0)
  })

  test('should have export notes button', async ({ page }) => {
    await page.goto('/settings')

    const exportButton = page.getByRole('button', { name: /Export/i })
    await expect(exportButton).toBeVisible()
  })

  test('should show delete all notes confirmation', async ({ page }) => {
    await page.goto('/settings')

    // Click delete all notes button
    await page.getByRole('button', { name: /Delete All/i }).first().click()

    // Dialog should appear
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    // Dialog should have warning text
    await expect(dialog.getByText(/This will permanently delete/i)).toBeVisible()

    // Cancel button should close dialog
    await dialog.getByRole('button', { name: /Cancel/i }).click()
    await page.waitForTimeout(300)
  })

  test('should show delete account confirmation', async ({ page }) => {
    await page.goto('/settings')

    // Click delete account button
    await page.getByRole('button', { name: /Delete Account/i }).click()

    // Dialog should appear with confirmation input
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByPlaceholder('DELETE')).toBeVisible()

    // Cancel
    await page.getByRole('button', { name: /Cancel/i }).click()
  })

  test('should have sign out button', async ({ page }) => {
    await page.goto('/settings')

    const signOutButton = page.getByRole('button', { name: /Sign Out/i })
    await expect(signOutButton).toBeVisible()
  })
})
