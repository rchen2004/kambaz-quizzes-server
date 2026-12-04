// Grade submitted answers against a quiz's answer key
export function gradeAttempt(quiz, submitted = []) {
  const list = Array.isArray(submitted) ? submitted : [];
  const byQuestion = new Map(list.map((a) => [a?.question, a?.answer]));
  const answers = (quiz.questions ?? []).map((q) => {
    const answer = byQuestion.get(q._id) ?? null;
    const correct = isCorrect(q, answer);
    return {
      question: q._id,
      answer,
      correct,
      pointsEarned: correct ? q.points : 0,
      correctAnswer: answerKey(q),
    };
  });
  return {
    answers,
    score: answers.reduce((sum, a) => sum + a.pointsEarned, 0),
    totalPoints: quiz.points,
  };
}

const normalize = (s) => String(s).trim().toLowerCase();

// The correct answer for one question, in the same form a student submits it
// (fill in the blank returns every accepted answer)
function answerKey(question) {
  switch (question.type) {
    case "MULTIPLE_CHOICE":
      return (question.choices ?? []).find((c) => c.correct)?._id ?? null;
    case "TRUE_FALSE":
      return question.correctAnswer;
    case "FILL_IN_BLANK":
      return question.possibleAnswers ?? [];
    default:
      return null;
  }
}

function isCorrect(question, answer) {
  if (answer === null || answer === undefined) return false;
  switch (question.type) {
    case "MULTIPLE_CHOICE":
      return (question.choices ?? []).some((c) => c.correct && c._id === answer);
    case "TRUE_FALSE":
      // Accepts true or "true"
      return String(answer) === String(question.correctAnswer);
    case "FILL_IN_BLANK":
      // Case-insensitive, ignoring surrounding spaces
      return (question.possibleAnswers ?? [])
        .map(normalize)
        .includes(normalize(answer));
    default:
      return false;
  }
}
