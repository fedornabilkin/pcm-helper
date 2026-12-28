import {expect, test} from '@playwright/test'

const strategies = [
  {slug: 'competition', title: 'Соперничество', counts: [3, 4]},
  {slug: 'avoidance', title: 'Избегание', counts: [4, 4]},
  {slug: 'compromise', title: 'Компромисс', counts: [4, 3]},
  {slug: 'collaboration', title: 'Сотрудничество', counts: [4, 4]},
  {slug: 'accommodation', title: 'Приспособление', counts: [3, 3]},
]

test.describe('@heavy Стратегии разрешения конфликтов', () => {
  test('Только прямой вход, пять плиток и отдельное пояснение каждого последствия', async ({page}) => {
    await page.goto('/')
    await expect(page.locator('.filter-card')).toHaveCount(6)
    await expect(page.locator('a[href^="/conflicts"]')).toHaveCount(0)
    await page.goto('/conflicts')
    const cards = page.locator('main .conflict-card')
    await expect(cards.locator('h2')).toHaveText(strategies.map(item => item.title))
    await expect(page.locator('header.app-header a[href^="/conflicts"], footer a[href^="/conflicts"]')).toHaveCount(0)

    for (const {slug, title, counts} of strategies) {
      const card = page.getByRole('link', {name: title, exact: true})
      await expect(card).toHaveAttribute('href', '/conflicts/' + slug)
      await expect(card.locator('h3')).toHaveText(['Злоупотребление', 'Пренебрежение'])
      const lists = card.getByRole('list')
      await expect(lists).toHaveCount(2)
      for (const [index, count] of counts.entries()) {
        await expect(lists.nth(index).getByRole('listitem')).toHaveCount(count)
      }
      const labels = await card.locator('li').allTextContents()
      if (slug === 'accommodation') expect(labels).toContain('Снижение личного вклада, анархия')
      await card.locator('li').first().click()
      await expect(page).toHaveURL('/conflicts/' + slug)
      await page.reload()
      await expect(page.getByRole('heading', {level: 1, name: title})).toBeVisible()
      await expect(page).toHaveTitle('PCM Helper. ' + title)
      await expect(page.locator('main blockquote p').nth(1)).toBeVisible()
      await expect(page.locator('main .group-heading')).toHaveText(['Злоупотребление', 'Пренебрежение'])
      await expect(page.locator('main .example')).toHaveCount(2)
      await expect(page.locator('main li h3')).toHaveText(labels)
      const details = await page.locator('main li p').allTextContents()
      expect(new Set(details.filter(detail => detail.trim())).size).toBe(labels.length)
      await expect(page.locator('main .question p')).toContainText('?')
      await page.getByRole('link', {name: 'Все стратегии'}).last().click()
      await expect(page).toHaveURL('/conflicts')
    }
  })

  test('С клавиатуры можно открыть плитку и вернуться к списку даже при ошибке в адресе', async ({page}) => {
    await page.setViewportSize({width: 320, height: 640})
    await page.goto('/conflicts')
    await page.getByRole('button', {name: /Подсказка: Стратегии/}).focus()
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', {name: 'Практикум', exact: true})).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('.conflict-card').first()).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', {level: 1, name: 'Соперничество'})).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/conflicts')
    await page.goto('/conflicts/unknown')
    await expect(page.getByRole('heading', {name: 'Стратегия не найдена'})).toBeVisible()
    await page.getByRole('link', {name: 'Все стратегии'}).press('Enter')
    await expect(page.locator('.conflict-card')).toHaveCount(5)
  })

  test('Список и подробная страница помещаются на экране во всех оформлениях и темах', async ({page}) => {
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'})
    for (const path of ['/conflicts', '/conflicts/accommodation', '/conflicts/practice']) {
      await page.goto(path)
      const designs = page.getByRole('group', {name: 'Оформление по фильтру восприятия'}).getByRole('button')
      await expect(designs).toHaveCount(7)
      for (const theme of ['light', 'dark']) {
        if (await page.locator('html').getAttribute('data-theme') !== theme) {
          await page.getByRole('button', {name: /Включить .* тему/}).click()
        }
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        for (const button of await designs.all()) {
          await button.click()
          for (const width of [320, 769, 1440]) {
            await page.setViewportSize({width, height: 800})
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
          }
        }
      }
    }
  })
})
