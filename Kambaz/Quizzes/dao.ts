import { v4 as uuidv4 } from "uuid";
import model from "./model";

function totalPoints(questions = []) {
  return questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
}

export default function QuizzesDao() {
  function findQuizzesForCourse(courseId, { publishedOnly = false } = {}) {
    const filter: Record<string, unknown> = { course: courseId };
    if (publishedOnly) filter.published = true;
    return model.find(filter).lean();
  }

  function findQuizById(quizId) {
    return model.findById(quizId).lean();
  }

  function createQuiz(quiz) {
    const questions = quiz.questions ?? [];
    return model.create({
      ...quiz,
      _id: uuidv4(),
      questions,
      points: totalPoints(questions),
    });
  }

  function updateQuiz(quizId, quizUpdates) {
    const updates = { ...quizUpdates };
    if (Array.isArray(updates.questions)) {
      updates.points = totalPoints(updates.questions);
    } else {
      delete updates.points; // points can't be set directly
    }
    return model.updateOne(
      { _id: quizId },
      { $set: updates },
      { runValidators: true }
    );
  }

  function deleteQuiz(quizId) {
    return model.deleteOne({ _id: quizId });
  }

  function deleteQuizzesForCourse(courseId) {
    return model.deleteMany({ course: courseId });
  }

  return {
    findQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    deleteQuizzesForCourse,
  };
}
