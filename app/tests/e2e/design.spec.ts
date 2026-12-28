import {expect, test} from '@playwright/test'

test('@heavy Оформление сохраняется независимо от темы и размера экрана', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'})
  await page.goto('/')
  const designs = page.getByRole('group', {name: 'Дизайн'})
  await expect(page.locator('.filter-card')).toHaveCount(6)
  await expect(designs.getByRole('button', {name: 'Воздух'})).toHaveAttribute('aria-pressed', 'true')

  for (const [label, id] of [['Бумага', 'paper'], ['Контур', 'line'], ['Воздух', 'air']]) {
    const button = designs.getByRole('button', {name: label})
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.app-shell')).toHaveAttribute('data-design', id)
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({width, height: 800})
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  }

  await designs.getByRole('button', {name: 'Бумага'}).click()
  await page.getByRole('button', {name: 'Включить тёмную тему'}).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(designs.getByRole('button', {name: 'Бумага'})).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('navigation', {name: 'Основные разделы'}).getByRole('link', {name: 'Части личности'}).click()
  await expect(page.getByRole('heading', {name: 'Части личности', level: 1})).toBeVisible()
  await expect(page.locator('.app-shell')).toHaveAttribute('data-design', 'paper')
})
