import {expect, test} from '@playwright/test'
import {conflictCourse} from '../../src/pcm/practice/conflicts/rounds'
import {completedIds, startPractice} from '../../src/pcm/practice/day'

const {allTasks, createRounds, roundCount} = conflictCourse
const taskById = new Map(allTasks.map(task => [task.id, task]))
const strategies = ['competition', 'avoidance', 'compromise', 'collaboration', 'accommodation']
const modes = ['appropriate', 'overuse', 'underuse']
const path = '/conflicts/practice'

test.describe('@heavy Практикум по конфликтам', () => {
  test('30 историй, два вопроса в каждой и равный охват всех вариантов', () => {
    expect(taskById.size).toBe(30)
    const questions = allTasks.flatMap(task => [task, task.followUp])
    expect(new Set(questions.map(q => q.id)).size).toBe(60)
    expect(new Set(questions.map(q => q.prompt)).size).toBe(60)
    for (const q of questions) {
      expect(q.id).toMatch(/^CF-\d{3}(-B)?$/)
      expect(q.options.filter(item => item.correct)).toHaveLength(1)
      expect(q.options.every(item => item.explanation.trim() && item.label.trim())).toBe(true)
      expect(new Set(q.options.map(item => item.label)).size).toBe(q.options.length)
      expect(q.options.map(item => item.id)).toEqual(q.id.endsWith('-B') ? modes : strategies)
    }
    const rounds = createRounds()
    expect(rounds).toHaveLength(6)
    expect(new Set(rounds.flat().map(task => task.id)).size).toBe(30)
    for (const round of rounds) {
      expect(round.map(task => task.options.find(item => item.correct)!.id).sort()).toEqual([...strategies].sort())
      expect(new Set(round.map(task => task.followUp.options.find(item => item.correct)!.id)).size).toBe(3)
    }
    for (const strategy of strategies) {
      const tasks = allTasks.filter(task => task.options.some(o => o.id === strategy && o.correct))
      for (const mode of modes) {
        expect(tasks.filter(task => task.followUp.options.some(o => o.id === mode && o.correct))).toHaveLength(2)
      }
    }
    const [first] = allTasks
    const saved = {date: '2027-01-03', rounds: [['invalid']], answers: {
      [first.followUp.id]: first.followUp.options.find(item => item.correct)!.id,
    }}
    const restored = startPractice(conflictCourse, saved, saved.date)
    expect(restored.rounds.flat()).toHaveLength(30)
    expect(restored.answers).toEqual({})
    expect(completedIds(allTasks, restored.answers).size).toBe(0)
  })

  test('Вход из раздела, ошибки на обоих шагах, восстановление, коды и справочник', async ({page, context}) => {
    await context.grantPermissions(['clipboard-write', 'clipboard-read'])
    await page.setViewportSize({width: 320, height: 680})
    await page.goto('/practice')
    const code = page.locator('.question-id button')
    const pcmId = await code.innerText()
    const pcmProgress = await page.evaluate(() => localStorage.getItem('pcm-practice-progress'))
    await page.goto('/conflicts')
    await page.getByRole('link', {name: 'Практикум', exact: true}).press('Enter')
    await expect(page).toHaveURL(path)
    await expect(page.locator('.practice-option')).toHaveCount(5)
    await page.locator('.practice-nav__item').nth(1).click()
    const task = taskById.get(await code.innerText())!
    const tracker = page.locator('.practice-daily-count')
    const next = page.getByRole('button', {name: 'Следующее задание'})
    for (const question of [task, task.followUp]) {
      await expect(tracker).toHaveText('Сегодня 0 / 30')
      await expect(code).toHaveText(question.id)
      await code.click()
      await expect(page.getByText('Скопировано', {exact: true})).toBeVisible()
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(question.id)
      const wrong = question.options.find(o => !o.correct)!
      await page.getByRole('button', {name: wrong.label, exact: true}).click()
      await expect(page.locator('.practice-feedback')).toContainText(wrong.explanation)
      await page.reload()
      await expect(code).toHaveText(question.id)
      await expect(page.locator('.practice-feedback')).toContainText(wrong.explanation)
      const right = question.options.find(o => o.correct)!
      await page.getByRole('button', {name: right.label, exact: true}).press('Enter')
      if (question === task) {
        await expect(page.locator('.practice-first-result')).toContainText(right.explanation)
        await expect(page.locator('.practice-option')).toHaveCount(3)
        await next.click()
        await expect(code).not.toHaveText(task.followUp.id)
        await page.reload()
        await expect(code).toHaveText(task.followUp.id)
        await page.locator('.practice-first-result summary').click()
        await expect(page.locator('details[open]')).toContainText(task.prompt)
      }
    }
    await expect(tracker).toHaveText('Сегодня 1 / 30')
    await expect(page.locator('.practice-nav__item').nth(1)).toBeDisabled()
    const target = task.options.find(o => o.correct)!.id
    await page.getByRole('link', {name: /Разбор стратегии/}).click()
    await expect(page).toHaveURL('/conflicts/' + target)
    await page.goBack()
    await expect(tracker).toHaveText('Сегодня 1 / 30')
    await expect(code).not.toHaveText(task.id)
    await page.getByRole('link', {name: 'Все стратегии'}).click()
    await expect(page).toHaveURL('/conflicts')
    expect(await page.evaluate(() => localStorage.getItem('pcm-practice-progress'))).toBe(pcmProgress)
    await page.goto('/practice')
    await expect(code).toHaveText(pcmId)
  })

  test('За день решаются шесть серий без повторов, в полночь начинается новый день', async ({browser}) => {
    const page = await browser.newPage({timezoneId: 'Europe/Moscow', viewport: {width: 375, height: 720}})
    await page.clock.install({time: new Date('2027-01-03T20:55:00Z')})
    await page.goto(path)
    const code = page.locator('.question-id button')
    const count = page.locator('.practice-daily-count')
    const seen = new Set<string>()
    for (let i = 0; i < allTasks.length; i++) {
      const task = taskById.get(await code.innerText())!
      expect(seen.has(task.id)).toBe(false)
      seen.add(task.id)
      for (const q of [task, task.followUp]) {
        await expect(page.locator('.practice-prompt')).toHaveText(q.prompt)
        await expect(count).toHaveText('Сегодня ' + i + ' / 30')
        const right = q.options.find(item => item.correct)!
        await page.getByRole('button', {name: right.label, exact: true}).click()
      }
      await expect(page.locator('.practice-feedback')).toContainText(task.followUp.options.find(item => item.correct)!.explanation)
      if (i + 1 < allTasks.length) {
        const name = (i + 1) % 5 === 0 ? 'Ещё 5 ситуаций' : 'Следующее задание'
        await page.getByRole('button', {name, exact: true}).click()
      }
    }
    await expect(count).toHaveText('Сегодня 30 / 30')
    await expect(page.locator('.practice-history-attempt')).toHaveCount(roundCount)
    await page.reload()
    await expect(page.getByText('Практика на сегодня завершена')).toBeVisible()
    await expect(code).toHaveCount(0)
    await expect(page.locator('.practice-reset')).toHaveCount(0)
    expect(await page.evaluate(() => localStorage.getItem('pcm-practice-history'))).toBeNull()
    await page.clock.fastForward(310_000)
    await expect(count).toHaveText('Сегодня 0 / 30')
    await expect(page.locator('.practice-option')).toHaveCount(5)
    await page.close()
  })
})
