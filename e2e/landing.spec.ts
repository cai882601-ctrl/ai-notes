import { test, expect } from '@playwright/test'

test.describe('Landing Page @noauth', () => {
  test('should display the landing page with hero section', async ({ page }) => {
    await page.goto('/')

    // Check page title
    await expect(page).toHaveTitle(/AI Notes/)

    // Check hero elements
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText(/AI Notes/i).first()).toBeVisible()

    // Check navigation (use nav context to avoid footer duplicates)
    const nav = page.getByRole('navigation')
    await expect(nav.getByRole('link', { name: /Product/i })).toBeVisible()
    await expect(nav.getByRole('link', { name: /Pricing/i })).toBeVisible()
  })

  test('should have working CTA buttons', async ({ page }) => {
    await page.goto('/')

    // Check "Try for free" button exists and links to login
    const ctaButton = page.getByRole('link', { name: /Try for free/i })
    await expect(ctaButton).toBeVisible()
    await expect(ctaButton).toHaveAttribute('href', '/login')
  })

  test('should have login link in header', async ({ page }) => {
    await page.goto('/')

    const loginLink = page.getByRole('link', { name: /Log in/i })
    await expect(loginLink).toBeVisible()
    await expect(loginLink).toHaveAttribute('href', '/login')
  })

  test('should navigate to login page', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('link', { name: /Log in/i }).click()
    await expect(page).toHaveURL(/\/login/)
  })

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')

    // Hero should still be visible
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    // CTA should be accessible
    await expect(page.getByRole('link', { name: /Try for free/i })).toBeVisible()
  })
})
