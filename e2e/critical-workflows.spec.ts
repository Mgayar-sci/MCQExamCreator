import { expect, test } from '@playwright/test'

const practiceRows = [
  {
    printIndex: 1,
    question: 'Capital of France?',
    choice_A: 'Berlin',
    choice_B: 'Paris',
    choice_C: 'Rome',
    choice_D: 'Madrid',
    choice_E: '',
    choice_F: '',
    answer_letter: 'B',
    answer_index: 1,
    answer_text: 'Paris',
    section: 'Geo',
  },
]

test('practice session answers a question and completes with a score', async ({ page }) => {
  await page.goto('/practice')
  await page.evaluate((rows) => {
    localStorage.setItem('examconv:v3', JSON.stringify(rows))
  }, practiceRows)
  await page.reload()

  await expect(page.getByText('1 valid questions are available for practice.')).toBeVisible()
  await page.getByRole('button', { name: 'Start practice' }).click()
  await expect(page.getByText('Capital of France?')).toBeVisible()
  await page.getByRole('button', { name: 'B. Paris' }).click()
  await page.getByRole('button', { name: 'Finish' }).click()

  await expect(page.getByText('Score: 1 / 1')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Retry missed' })).toBeDisabled()
})

test('empty-state recovery links return from guarded routes to Import/Edit', async ({ page }) => {
  await page.goto('/practice')
  await page.evaluate(() => localStorage.clear())
  await page.reload()

  await expect(page.getByRole('heading', { level: 3, name: 'No questions loaded' })).toBeVisible()
  await page.getByRole('link', { name: 'Go to Import/Edit' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Import and Edit' })).toBeVisible()

  await page.getByRole('link', { name: 'Exam Builder' }).click()
  await expect(page.getByRole('heading', { level: 3, name: 'No eligible questions' })).toBeVisible()
  await page.getByRole('link', { name: 'Go to Import/Edit' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Import and Edit' })).toBeVisible()

  await page.getByRole('link', { name: 'Export' }).click()
  await expect(page.getByRole('heading', { level: 3, name: 'Nothing to export' })).toBeVisible()
  await page.getByRole('link', { name: 'Go to Import/Edit' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Import and Edit' })).toBeVisible()
})

test('legacy storage migrates on application boot and remains available to exports', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear()
    localStorage.setItem(
      'examconv:v2',
      JSON.stringify({ data: [{
        printIndex: 3,
        question: 'Migrated legacy question?',
        choice_A: 'First',
        choice_B: 'Second',
        choice_C: 'Third',
        choice_D: 'Fourth',
        choice_E: '',
        choice_F: '',
        answer_letter: 'C',
        answer_index: 2,
        answer_text: 'Third',
        section: 'Legacy',
      }] }),
    )
  })

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 2, name: 'Import and Edit' })).toBeVisible()
  await page.getByRole('button', { name: 'Edit Question 1 question' }).click()
  await expect(page.getByRole('textbox', { name: 'Question 1 question' })).toHaveValue('Migrated legacy question?')
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('examconv:v3') || '[]').length)).toBe(1)

  await page.getByRole('link', { name: 'Export' }).click()
  await expect(page.getByLabel('CSV output')).toHaveValue(/Migrated legacy question\?/)
  await expect(page.getByLabel('JSON output')).toHaveValue(/Migrated legacy question\?/)
})

test('Import/Edit keeps the wide dataset table inside the mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/import-edit')
  await page.evaluate((rows) => {
    localStorage.setItem('examconv:v3', JSON.stringify(rows))
  }, practiceRows)
  await page.reload()

  await expect(page.getByRole('heading', { level: 3, name: /Current dataset/ })).toBeVisible()
  await expect(page.locator('.dataset-table input, .dataset-table select')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await expect
    .poll(() => page.locator('.dataset-table-wrap').evaluate((element) => element.scrollWidth > element.clientWidth))
    .toBe(true)

  await page.getByRole('button', { name: 'Edit Question 1 question' }).click()
  await expect(page.getByRole('textbox', { name: 'Question 1 question' })).toHaveValue(practiceRows[0].question)
})