export const defaultGradingScale = [
  { min: 80, grade: "A", remarks: "Excellent" },
  { min: 70, grade: "B", remarks: "Very Good" },
  { min: 60, grade: "C", remarks: "Good" },
  { min: 50, grade: "D", remarks: "Fair" },
  { min: 0, grade: "E", remarks: "Needs Improvement" },
];

export function gradePercentage(percentage, scale = defaultGradingScale) {
  const rule = [...scale].sort((a, b) => b.min - a.min).find((item) => percentage >= item.min) || defaultGradingScale.at(-1);
  return { grade: rule.grade, remarks: rule.remarks };
}

export function calculateGrade(questions, answers, scale = defaultGradingScale) {
  const answerMap = answers && typeof answers === "object" ? answers : {};
  const details = questions.map((question, index) => {
    const selected = typeof answerMap[index] === "string" ? answerMap[index] : "";
    return { area: question.area, prompt: question.prompt, selected, correctAnswer: question.answer, isCorrect: selected === question.answer, explanation: question.explanation };
  });
  const totalQuestions = details.length;
  const correctAnswers = details.filter((item) => item.isCorrect).length;
  const percentage = totalQuestions ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  return {
    totalQuestions, correctAnswers, wrongAnswers: totalQuestions - correctAnswers,
    totalMarks: totalQuestions, marksAwarded: correctAnswers, percentage,
    ...gradePercentage(percentage, scale), answers: details,
  };
}
