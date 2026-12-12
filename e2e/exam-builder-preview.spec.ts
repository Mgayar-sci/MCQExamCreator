import { expect, test } from '@playwright/test'

test('exam builder preview reflects key mode and print toggles', async ({ page }) => {
  await page.goto('/exam-builder')

  await page.evaluate(() => {
    localStorage.setItem(
      'examconv:v3',
      JSON.stringify([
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
        {
          printIndex: 2,
          question: '2 + 2 = ?',
          choice_A: '3',
          choice_B: '4',
          choice_C: '5',
          choice_D: '6',
          choice_E: '',
          choice_F: '',
          answer_letter: 'B',
          answer_index: 1,
          answer_text: '4',
          section: 'Math',
        },
      ]),
    )
  })

  await page.reload()

  await page.getByLabel('Total mark').fill('20')
  await page.getByRole('button', { name: /Generate exams/ }).click()

  const preview = page.frameLocator('iframe[title="Exam preview"]')
  await expect(preview.locator('text=Answer sheet — write the letter of your answer under the question number')).toBeVisible()
  await expect(preview.locator('h2:has-text("Geo")')).toBeVisible()
  await expect(preview.locator('.qm')).toHaveCount(2)

  await page.getByRole('tab', { name: 'Version 1 — Answer Key' }).click()
  await expect(preview.locator('text=Correct answers')).toBeVisible()
  await page.getByRole('tab', { name: 'Version 1', exact: true }).click()

  await page.getByLabel('Show mark per question').uncheck()
  await page.getByLabel('Section headings').uncheck()
  await page.getByLabel('Answer key mode').selectOption('none')
  await page.getByRole('button', { name: /Generate exams/ }).click()

  await expect(preview.locator('text=Correct answers')).toHaveCount(0)
  await expect(preview.locator('h2:has-text("Geo")')).toHaveCount(0)
  await expect(preview.locator('.qm')).toHaveCount(0)
})
