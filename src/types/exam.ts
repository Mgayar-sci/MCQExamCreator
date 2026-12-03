export type AnswerLetter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'

export interface QuestionRow {
  printIndex: number | string
  question: string
  choice_A: string
  choice_B: string
  choice_C: string
  choice_D: string
  choice_E: string
  choice_F: string
  answer_letter: string
  answer_index: number | string
  answer_text: string
  section: string
}

export interface LegacyStorageShape {
  data?: QuestionRow[]
  section?: string
  base?: number
  mode?: string
  start?: number
  delim?: string
  bom?: boolean
  keep?: boolean
}
