import type { TrainingModule } from "@/data"

export interface ModuleMatch {
  module: TrainingModule
  /** The claimant questions this module speaks to. */
  questions: string[]
}

/**
 * Modules that answer at least one of the questions, most questions first. A module answers a
 * question when the question contains one of its `answers` phrases (case-insensitive).
 */
export function recommendModules(questions: string[], modules: readonly TrainingModule[]): ModuleMatch[] {
  return modules
    .map((module) => ({
      module,
      questions: questions.filter((q) => module.answers.some((phrase) => q.toLowerCase().includes(phrase))),
    }))
    .filter((m) => m.questions.length > 0)
    .sort((a, b) => b.questions.length - a.questions.length)
}
