import { expect, test } from '@playwright/test'

test('parse -> commit -> export parity flow', async ({ page }) => {
  await page.goto('/import-edit')

  await page.evaluate(() => {
    localStorage.clear()
  })
  await page.reload()

  await page.getByLabel('Source mode').selectOption('text')
  await page.getByLabel('Raw input').fill(
    '1) Capital of France?\nA) Berlin\nB) Paris\nC) Rome\nD) Madrid\nAnswer: B\n\n2) 2 + 2 = ?\nA) 3\nB) 4\nC) 5\nD) 6\nAnswer: B',
  )

  await page.getByRole('button', { name: 'Parse' }).click()
  await expect(page.getByText('Parsed 2 question rows.')).toBeVisible()

  await page.getByRole('button', { name: 'Replace dataset' }).click()
  await expect(page.getByText('Replaced dataset with 2 rows.')).toBeVisible()
  await expect(page.getByText(/Dataset:\s*2\s*questions/)).toBeVisible()

  await page.getByRole('link', { name: 'Export' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Export' })).toBeVisible()

  const textareas = page.locator('textarea')
  await expect(textareas).toHaveCount(2)
  await expect(textareas.nth(0)).toHaveValue(/printIndex,question,choice_A,choice_B,choice_C,choice_D,answer_letter,answer_index,answer_text,section/)
  await expect(textareas.nth(0)).toHaveValue(/Capital of France\?/)
  await expect(textareas.nth(0)).toHaveValue(/2 \+ 2 = \?/) 
  await expect(textareas.nth(1)).toHaveValue(/"question": "Capital of France\?"/)
  await expect(textareas.nth(1)).toHaveValue(/"question": "2 \+ 2 = \?"/)
})
