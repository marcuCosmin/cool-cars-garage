import { reportsQuestionsSections } from "@/globals/firestore/firestore.const"
import type { ReportsQuestion } from "@/globals/firestore/firestore.model"

const questionKeys = ["label", "section", "isBlocking", "showNotApplicable"]

const isReportsQuestion = (value: unknown): value is ReportsQuestion => {
  if (typeof value !== "object" || value === null) {
    return false
  }

  if (Object.keys(value).some(key => !questionKeys.includes(key))) {
    return false
  }

  if (!("label" in value) || typeof value.label !== "string") {
    return false
  }

  if (
    !("section" in value) ||
    !reportsQuestionsSections.some(section => section === value.section)
  ) {
    return false
  }

  if ("isBlocking" in value && typeof value.isBlocking !== "boolean") {
    return false
  }

  if (
    "showNotApplicable" in value &&
    typeof value.showNotApplicable !== "boolean"
  ) {
    return false
  }

  return true
}

type QuestionsValidationResult =
  | { error: string; questions: null }
  | { error: null; questions: ReportsQuestion[] }

const invalidQuestionsDataResult: QuestionsValidationResult = {
  error: "Invalid questions data",
  questions: null
}

export const getQuestionsValidationResult = (
  body: unknown
): QuestionsValidationResult => {
  if (typeof body !== "object" || body === null) {
    return invalidQuestionsDataResult
  }

  if (Object.keys(body).length !== 1 || !("questions" in body)) {
    return invalidQuestionsDataResult
  }

  const { questions } = body

  if (!Array.isArray(questions) || !questions.every(isReportsQuestion)) {
    return invalidQuestionsDataResult
  }

  if (!questions.length) {
    return { error: "At least one question is required", questions: null }
  }

  if (questions.some(({ label }) => !label.trim())) {
    return { error: "Questions can't have an empty label", questions: null }
  }

  return {
    error: null,
    questions: questions.map(
      ({ label, section, isBlocking, showNotApplicable }) => {
        const question: ReportsQuestion = { label, section }

        if (isBlocking) {
          question.isBlocking = true
        }

        if (showNotApplicable) {
          question.showNotApplicable = true
        }

        return question
      }
    )
  }
}
