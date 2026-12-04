import QuizAttemptsDao from "./dao";
import QuizzesDao from "../Quizzes/dao";
import { gradeAttempt } from "./grading";

const EDITOR_ROLES = ["FACULTY", "ADMIN"];

export default function QuizAttemptRoutes(app) {
  const dao = QuizAttemptsDao();
  const quizzesDao = QuizzesDao();

  const currentUser = (req) => req.session["currentUser"];
  const canEdit = (req) => EDITOR_ROLES.includes(currentUser(req)?.role);

  const attemptsAllowed = (quiz) =>
    quiz.multipleAttempts ? quiz.howManyAttempts : 1;

  // Returns why the quiz can't be taken right now, or null if it can
  const closedReason = (quiz, now = new Date()) => {
    if (quiz.availableDate && now < quiz.availableDate) {
      return "Quiz is not available yet";
    }
    if (quiz.untilDate && now > quiz.untilDate) return "Quiz is closed";
    return null;
  };

  // Whether the quiz lets the student see the answers on this attempt
  const revealsAnswers = (quiz, attempt, now = new Date()) => {
    if (!quiz) return false;
    switch (quiz.showCorrectAnswers ?? "IMMEDIATELY") {
      case "NEVER":
        return false;
      case "AFTER_LAST_ATTEMPT":
        return attempt.attemptNumber >= attemptsAllowed(quiz);
      case "AFTER_DUE_DATE":
        // show answers if due date does not exist
        return !quiz.dueDate || now > quiz.dueDate;
      default: // IMMEDIATELY
        return true;
    }
  };

  // Modifies an attempt for the student: adds answersRevealed and removes each
  // answer's correctAnswer unless the quiz allows showing it
  const present = (attempt, quiz) => {
    const plain = attempt.toObject ? attempt.toObject() : attempt;
    const reveal = revealsAnswers(quiz, plain);
    return {
      ...plain,
      answersRevealed: reveal,
      answers: (plain.answers ?? []).map(({ correctAnswer, ...answer }) =>
        reveal ? { ...answer, correctAnswer } : answer
      ),
    };
  };

  const submitAttempt = async (req, res) => {
    const user = currentUser(req);
    if (!user) {
      res.sendStatus(401);
      return;
    }
    const quiz = await quizzesDao.findQuizById(req.params.quizId);
    if (!quiz || !quiz.published) {
      res.sendStatus(404);
      return;
    }
    const reason = closedReason(quiz);
    if (reason) {
      res.status(403).json({ message: reason });
      return;
    }
    if (quiz.accessCode && req.body?.accessCode !== quiz.accessCode) {
      res.status(403).json({ message: "Incorrect access code" });
      return;
    }
    const used = await dao.countAttempts(quiz._id, user._id);
    if (used >= attemptsAllowed(quiz)) {
      res.status(403).json({ message: "No attempts remaining" });
      return;
    }

    const graded = gradeAttempt(quiz, req.body?.answers);
    const attempt = await dao.createAttempt({
      ...graded,
      quiz: quiz._id,
      course: quiz.course,
      user: user._id,
      attemptNumber: used + 1,
    });
    res.json(present(attempt, quiz));
  };

  // Checks the access code before the student starts
  const checkAccessCode = async (req, res) => {
    if (!currentUser(req)) {
      res.sendStatus(401);
      return;
    }
    const quiz = await quizzesDao.findQuizById(req.params.quizId);
    if (!quiz || (!quiz.published && !canEdit(req))) {
      res.sendStatus(404);
      return;
    }
    if (quiz.accessCode && req.body?.accessCode !== quiz.accessCode) {
      res.status(403).json({ message: "Incorrect access code" });
      return;
    }
    res.sendStatus(204);
  };

  // Faculty preview - score the answers like a regular attempt but don't save
  const previewAttempt = async (req, res) => {
    if (!currentUser(req)) {
      res.sendStatus(401);
      return;
    }
    if (!canEdit(req)) {
      res.sendStatus(403);
      return;
    }
    const quiz = await quizzesDao.findQuizById(req.params.quizId);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    res.json(gradeAttempt(quiz, req.body?.answers));
  };

  const findMyLatestAttempt = async (req, res) => {
    const user = currentUser(req);
    if (!user) {
      res.sendStatus(401);
      return;
    }
    const { quizId } = req.params;
    const attempt = await dao.findLatestAttempt(quizId, user._id);
    if (!attempt) {
      res.sendStatus(404);
      return;
    }
    const quiz = await quizzesDao.findQuizById(quizId);
    res.json(present(attempt, quiz));
  };

  const findMyLatestAttemptsForCourse = async (req, res) => {
    const user = currentUser(req);
    if (!user) {
      res.sendStatus(401);
      return;
    }
    const { courseId } = req.params;
    const [attempts, quizzes] = await Promise.all([
      dao.findLatestAttemptsForCourse(courseId, user._id),
      quizzesDao.findQuizzesForCourse(courseId),
    ]);
    const quizzesById = new Map(quizzes.map((q) => [q._id, q]));
    res.json(attempts.map((a) => present(a, quizzesById.get(a.quiz))));
  };

  app.post("/api/quizzes/:quizId/attempts", submitAttempt);
  app.post("/api/quizzes/:quizId/access-code", checkAccessCode);
  app.post("/api/quizzes/:quizId/preview", previewAttempt);
  app.get("/api/quizzes/:quizId/attempts/latest", findMyLatestAttempt);
  app.get(
    "/api/courses/:courseId/quiz-attempts/latest",
    findMyLatestAttemptsForCourse
  );
}
