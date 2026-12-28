import {expect, test} from '@playwright/test'

const routes = [
  '/', '/personality', '/interaction', '/channel', '/needs', '/practice', '/conversation',
  '/dictionary', '/stress', '/payment', '/mymra-creation', '/missing-page',
]

test('@heavy Страницы и навигация помещаются на узком экране и на границах сетки', async ({page}) => {
  for (const route of routes) {
    await test.step(route, async () => {
      await page.goto(route)
      await expect(page.locator('main > *').first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      for (const width of [320, 769, 1024, 1280]) {
        await page.setViewportSize({width, height: 640})
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        expect(await page.locator('.app-navigation').evaluate(nav => nav.scrollWidth - nav.clientWidth)).toBeLessThanOrEqual(1)
      }
    })
  }
})

test.describe('@heavy Управление на телефоне', () => {
  test.use({viewport: {width: 320, height: 568}, hasTouch: true})

  test('У иконок остались названия, у окон есть поля и кнопка закрытия', async ({page}) => {
    await page.goto('/')
    for (const group of ['.app-navigation', '.service-shortcuts', '.pcm-learning-nav__steps', '.designs']) {
      const links = page.locator(group).locator('a, button')
      expect(await links.count()).toBeGreaterThan(0)
      for (const link of await links.all()) {
        await expect(link).toHaveAccessibleName(/.+/)
        await expect(link.locator('i')).toBeVisible()
        expect((await link.innerText()).trim()).toBe('')
      }
    }
    const card = page.locator('.filter-card').first()
    for (const name of ['Слова', 'Потребности', 'Стресс']) {
      await card.getByRole('button', {name}).tap()
      const modal = page.locator('.modal.is-active .modal-card')
      await expect(modal).toBeVisible()
      expect(await modal.evaluate(el => {
        const rect = el.getBoundingClientRect()
        return rect.left > 0 && rect.right < innerWidth && el.scrollWidth <= el.clientWidth
      })).toBe(true)
      await modal.getByRole('button', {name: 'Закрыть'}).tap()
    }
  })

  test('Подсказки открываются касанием и с клавиатуры, предупреждение остаётся на виду', async ({page}) => {
    await page.goto('/stress')
    for (const width of [320, 1280]) {
      await page.setViewportSize({width, height: 600})
      const button = page.locator('.service-heading .hint-button')
      const hint = page.locator('.service-heading .hint-text')
      await expect(hint).toBeHidden()
      if (width === 320) await button.tap()
      else await button.press('Enter')
      await expect(hint).toBeVisible()
      expect(await hint.evaluate(el => {
        const rect = el.getBoundingClientRect()
        return rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight
      })).toBe(true)
      await page.keyboard.press('Escape')
      await expect(hint).toBeHidden()
    }
    await page.getByRole('switch').click()
    await expect(page.getByText(/обратитесь в экстренные службы/)).toBeVisible()
  })
})
