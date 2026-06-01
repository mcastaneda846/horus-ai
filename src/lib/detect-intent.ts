export function detectIntent(
  question: string
) {

  const lower =
    question.toLowerCase();

  if (
    lower.includes("puedo tomar")
  ) {
    return "medication_question";
  }

  if (
    lower.includes("diabetes")
  ) {
    return "condition_question";
  }

  return "general";
}