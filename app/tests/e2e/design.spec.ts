import {expect, test} from '@playwright/test'

test('@heavy Классика и шесть оформлений PCM работают независимо от темы', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'})
  await page.goto('/')
  const group = page.getByRole('group', {name: 'Оформление по фильтру восприятия'})
  const classic = group.getByRole('button', {name: 'Классика'})
  const cards = page.locator('.filter-card')
  await expect(cards).toHaveCount(6)
  await expect(group.getByRole('button')).toHaveCount(7)
  await expect(classic).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.app-logo-carousel__item')).toHaveCount(6)
  await page.evaluate(() => localStorage.setItem('pcm-helper-design', 'paper'))
  await page.reload()
  await expect(classic).toHaveAttribute('aria-pressed', 'true')

  for (const [label, id] of [
    ['Логик', 'logic'], ['Упорный', 'persistent'], ['Душевный', 'soulful'],
    ['Мечтатель', 'dreamer'], ['Бунтарь', 'rebel'], ['Деятель', 'activist'],
  ]) {
    const button = group.getByRole('button', {name: label})
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.app-shell')).toHaveAttribute('data-design', id)
    await expect(cards.first().locator('.card-header-title')).toHaveText(label)
    await expect(page.locator('.filter-example')).toBeVisible()
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({width, height: 800})
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  }

  await page.getByRole('button', {name: 'Включить тёмную тему'}).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('.app-shell')).toHaveAttribute('data-design', 'activist')
  await page.getByRole('link', {name: 'Части личности', exact: true}).first().click()
  await expect(page.getByRole('heading', {name: 'Части личности', level: 1})).toBeVisible()
  await classic.click()
  await expect(page.locator('.filter-example')).toHaveCount(0)
  await page.reload()
  await expect(classic).toHaveAttribute('aria-pressed', 'true')
})

test('@heavy У кнопки оплаты неподвижная рамка, у логотипа движутся иконки', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'})
  await page.goto('/')
  const icon = page.locator('.app-logo-carousel__item').first()
  const transform = () => icon.evaluate(node => getComputedStyle(node).transform)
  const start = await transform()
  await expect.poll(transform).not.toBe(start)
  const frame = page.locator('footer .boxb')
  await expect(frame).toHaveCSS('transform', 'none')
  expect(await frame.evaluate(node => getComputedStyle(node, '::after').content)).toBe('none')
  const angle = () => frame.evaluate(node => getComputedStyle(node).getPropertyValue('--border-angle'))
  const initialAngle = await angle()
  await expect.poll(angle).not.toBe(initialAngle)
  await frame.getByRole('link').click()
  await expect(page).toHaveURL(/\/payment$/)
})
