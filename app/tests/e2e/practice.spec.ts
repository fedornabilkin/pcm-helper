import {expect, test} from '@playwright/test'
import {allTasks, createRounds, pcmCourse} from '../../src/pcm/practice/rounds'
import {completedIds, startPractice} from '../../src/pcm/practice/day'
import {PCM_HINT_FILTERS} from '../../src/networker/entity/graph/pcmHint'

const filters = PCM_HINT_FILTERS.map(item => item.value).sort()
const codes = allTasks.map(task => task.id).sort()

test.describe('@heavy Практикум', () => {
  test('Все вопросы имеют уникальный код, один ответ и разбор каждого варианта', () => {
    expect(new Set(codes).size).toBe(48)
    expect(new Set(allTasks.map(task => task.prompt)).size).toBe(allTasks.length)
    for (const task of allTasks) {
      expect(task.id).toMatch(/^PCM-\d{3}$/)
      expect(task.situation).toMatch(/\?$/)
      expect(task.principle.trim()).toBeTruthy()
      expect(task.options).toHaveLength(task.skill === 'filter' ? 6 : 4)
      expect(task.options.filter(item => item.correct)).toHaveLength(1)
      for (const field of ['id', 'label', 'explanation'] as const) {
        const values = task.options.map(option => option[field].trim())
        expect(values).not.toContain('')
        expect(new Set(values).size).toBe(values.length)
      }
      if (task.skill === 'filter') {
        expect(task.options.map(item => item.id).sort()).toEqual(filters)
        expect(task.options.find(item => item.correct)?.id).toBe(task.filter)
      }
    }
  })

  test('За шесть серий каждый навык охватывает все фильтры, за двенадцать нет повторов', () => {
    const rounds = createRounds()
    expect(rounds).toHaveLength(12)
    expect(rounds.flat().map(task => task.id).sort()).toEqual(codes)
    for (const round of rounds) {
      expect(round.map(task => task.skill)).toEqual(['filter', 'channel', 'repair', 'style'])
      expect(new Set(round.map(task => task.filter)).size).toBe(4)
    }
    for (const block of [rounds.slice(0, 6), rounds.slice(6)]) {
      for (let skill = 0; skill < 4; skill++) {
        expect(block.map(round => round[skill].filter).sort()).toEqual(filters)
      }
    }
    const invalid = startPractice(pcmCourse, {rounds: [['removed']], answers: {}, mistakes: 2, elapsed: 10})
    expect(invalid.rounds.flat().map(task => task.id).sort()).toEqual(codes)
    expect(invalid.stats[0].mistakes).toBe(0)
  })

  test('Из прежнего формата переносятся ответы текущей серии и восстанавливается полный набор', () => {
    const plan = createRounds()
    for (let i = 0; i < plan.length; i++) {
      const [first, second] = plan[i]
      const saved = {
        rounds: plan.slice(i).map(round => round.map(task => task.id)),
        answers: {
          [first.id]: first.options.find(option => option.correct)!.id,
          [second.id]: second.options.find(option => !option.correct)!.id,
        },
        mistakes: 1, elapsed: 500,
      }
      const migrated = startPractice(pcmCourse, saved, '2026-03-15')
      expect(migrated.answers).toEqual(saved.answers)
      expect([...completedIds(allTasks, migrated.answers)]).toEqual([first.id])
      expect(migrated.stats[0]).toEqual({mistakes: 1, elapsed: 500})
      expect(migrated.rounds.flat().map(task => task.id).sort()).toEqual(codes)
      for (const round of migrated.rounds) expect(new Set(round.map(task => task.filter)).size).toBe(4)
      expect(startPractice(pcmCourse, {...saved, date: '2026-03-15'}, '2026-03-16').answers).toEqual({})
    }
  })

  test('Код копируется, а при отказе браузера остаётся доступен для ручного копирования', async ({page, context}) => {
    await context.grantPermissions(['clipboard-write', 'clipboard-read'])
    await page.setViewportSize({width: 320, height: 640})
    await page.goto('/practice')
    const copy = page.getByRole('button', {name: /Скопировать код вопроса/})
    const first = await copy.innerText()
    expect(codes).toContain(first)
    await copy.click()
    await expect(page.getByText('Скопировано', {exact: true})).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(first)
    await page.reload()
    await expect(copy).toHaveText(first)
    await page.locator('.practice-nav__item').nth(1).click()
    await expect(copy).not.toHaveText(first)
    await expect(page.getByText('Скопировано', {exact: true})).toHaveCount(0)
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value: undefined}))
    await copy.press('Enter')
    await expect(page.getByText('Скопируйте код вручную')).toBeVisible()
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(await copy.innerText())
    await expect(page.locator('.practice-feedback')).toHaveCount(0)
  })

  test('Разбор, повторная попытка и смена серии сохраняют результат ровно один раз', async ({page}) => {
    await page.goto('/practice')
    const currentCode = page.locator('.question-id button')
    const firstRound = []
    for (let index = 0; index < 4; index++) {
      const id = await currentCode.innerText()
      firstRound.push(id)
      const task = allTasks.find(item => item.id === id)!
      await expect(page.locator('.practice-prompt')).toHaveText(task.prompt)
      const wrong = task.options.find(item => !item.correct)!
      const right = task.options.find(item => item.correct)!
      if (index === 0) {
        await page.getByRole('button', {name: wrong.label, exact: true}).click()
        await expect(page.locator('.practice-feedback')).toContainText(wrong.explanation)
        await page.reload()
        await expect(currentCode).toHaveText(id)
        await expect(page.locator('.practice-feedback')).toContainText(wrong.explanation)
      }
      await page.getByRole('button', {name: right.label, exact: true}).click()
      await expect(page.locator('.practice-feedback')).toContainText(right.explanation)
      if (task.skill !== 'filter') {
        const focus = PCM_HINT_FILTERS.find(item => item.value === task.filter)!
        await expect(page.locator('.practice-focus')).toContainText(focus.label)
      }
      if (index < 3) await page.getByRole('button', {name: 'Следующее задание'}).click()
    }
    await expect(page.locator('.practice-history-attempt')).toHaveCount(1)
    await expect(page.locator('.practice-history-attempt')).toContainText('1 ошибка')
    await page.reload()
    await expect(page.locator('.practice-nav__item.is-complete')).toHaveCount(4)
    await expect(currentCode).toHaveCount(0)
    await page.getByRole('button', {name: 'Ещё 4 ситуации'}).click()
    expect(firstRound).not.toContain(await currentCode.innerText())
    await expect(page.locator('.practice-nav__item.is-complete')).toHaveCount(0)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('pcm-practice-history') ?? '{}'))
    expect(saved.days[0].attempts).toMatchObject([{mistakes: 1, total: 4}])
  })

  test('После пропуска серии можно закончить её без повторной выдачи решённого вопроса', async ({page}) => {
    await page.goto('/practice')
    const code = page.locator('.question-id button')
    const first = await code.innerText()
    const right = allTasks.find(task => task.id === first)!.options.find(item => item.correct)!
    await page.getByRole('button', {name: right.label, exact: true}).click()
    await expect(page.locator('.practice-daily-count')).toHaveText('Сегодня 1 / 48')
    const skip = page.getByRole('button', {name: 'Перейти к другой серии'})
    for (let i = 0; i < 12; i++) {
      await skip.click()
      await expect(code).not.toHaveText(first)
    }
    await expect(page.getByText('Серия 1 из 12')).toBeVisible()
    await page.reload()
    await expect(page.locator('.practice-nav__item').first()).toBeDisabled()
    await expect(page.locator('.practice-nav__item').nth(1)).toHaveAttribute('aria-pressed', 'true')
    for (let i = 0; i < 3; i++) {
      await page.getByRole('button', {name: 'Следующее задание'}).click()
      await expect(code).not.toHaveText(first)
    }
    await expect(page.locator('.practice-history-attempt')).toHaveCount(0)
  })

  test('Все 48 вопросов решаются один раз до местной полуночи', async ({browser}) => {
    const page = await browser.newPage({timezoneId: 'Asia/Yekaterinburg', viewport: {width: 320, height: 640}})
    await page.clock.install({time: new Date('2026-03-15T18:58:00Z')})
    await page.goto('/practice')
    const code = page.locator('.question-id button')
    const count = page.locator('.practice-daily-count')
    const seen = new Set<string>()
    for (let i = 1; i <= codes.length; i++) {
      const current = await code.innerText()
      expect(seen.has(current)).toBe(false)
      seen.add(current)
      const task = allTasks.find(item => item.id === current)!
      const right = task.options.find(item => item.correct)!
      await page.getByRole('button', {name: right.label, exact: true}).click()
      if (i === codes.length) break
      const next = i % 4 === 0 ? 'Ещё 4 ситуации' : 'Следующее задание'
      await page.getByRole('button', {name: next, exact: true}).click()
    }
    await expect(count).toHaveText('Сегодня 48 / 48')
    await expect(page.getByText(/Все 48 заданий на сегодня выполнены/)).toBeVisible()
    await expect(page.locator('.practice-card__footer button, .practice-reset')).toHaveCount(0)
    await page.reload()
    await expect(page.getByText('Практика на сегодня завершена')).toBeVisible()
    await expect(page.locator('.practice-history-attempt')).toHaveCount(12)
    await expect(page.locator('.practice-history-day__header')).toContainText('12 серий')
    await expect(code).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await page.clock.fastForward(125_000)
    await expect(count).toHaveText('Сегодня 0 / 48')
    await expect(code).toBeVisible()
    await expect(page.locator('.practice-nav__item.is-complete')).toHaveCount(0)
    await expect(page.locator('.practice-history-day')).toHaveCount(1)
    await page.close()
  })

  test('Ответ в соседней вкладке исключает вопрос из практики', async ({page, context}) => {
    await page.goto('/practice')
    const code = page.locator('.question-id button')
    const first = await code.innerText()
    const other = await context.newPage()
    await other.goto('/practice')
    await expect(other.locator('.question-id button')).toHaveText(first)
    const right = allTasks.find(task => task.id === first)!.options.find(item => item.correct)!
    await page.getByRole('button', {name: right.label, exact: true}).click()
    await expect(other.locator('.practice-daily-count')).toHaveText('Сегодня 1 / 48')
    await expect(other.locator('.question-id button')).not.toHaveText(first)
    await other.close()
  })
})
