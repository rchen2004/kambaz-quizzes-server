import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function QuizAttemptsDao() {
  function countAttempts(quizId, userId) {
    return model.countDocuments({ quiz: quizId, user: userId });
  }

  function createAttempt(attempt) {
    return model.create({ ...attempt, _id: uuidv4() });
  }

  function findLatestAttempt(quizId, userId) {
    return model
      .findOne({ quiz: quizId, user: userId })
      .sort({ attemptNumber: -1 })
      .lean();
  }

  // Latest attempt per quiz for one user in one course
  function findLatestAttemptsForCourse(courseId, userId) {
    return model.aggregate([
      { $match: { course: courseId, user: userId } },
      { $sort: { attemptNumber: -1 } },
      { $group: { _id: "$quiz", attempt: { $first: "$$ROOT" } } },
      { $replaceRoot: { newRoot: "$attempt" } },
    ]);
  }

  function deleteAttemptsForQuiz(quizId) {
    return model.deleteMany({ quiz: quizId });
  }

  function deleteAttemptsForCourse(courseId) {
    return model.deleteMany({ course: courseId });
  }

  return {
    countAttempts,
    createAttempt,
    findLatestAttempt,
    findLatestAttemptsForCourse,
    deleteAttemptsForQuiz,
    deleteAttemptsForCourse,
  };
}
