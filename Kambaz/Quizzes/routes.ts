import QuizzesDao from "./dao";
import QuizAttemptsDao from "../QuizAttempts/dao";

const EDITOR_ROLES = ["FACULTY", "ADMIN"];

export default function QuizRoutes(app) {
  const dao = QuizzesDao();
  const attemptsDao = QuizAttemptsDao();

  const currentUser = (req) => req.session["currentUser"];
  const canEdit = (req) => EDITOR_ROLES.includes(currentUser(req)?.role);

  // Check if current user has permissions to edit
  const requireEditor = (req, res) => {
    if (!currentUser(req)) {
      res.sendStatus(401);
      return false;
    }
    if (!canEdit(req)) {
      res.sendStatus(403);
      return false;
    }
    return true;
  };

  // Remove the answer key and access code for students taking the quiz.
  // requiresAccessCode tells the Take page whether to ask for the code.
  const withoutAnswers = ({ accessCode, ...quiz }) => ({
    ...quiz,
    requiresAccessCode: Boolean(accessCode),
    questions: (quiz.questions ?? []).map(
      ({ correctAnswer, possibleAnswers, choices, ...question }) => ({
        ...question,
        choices: (choices ?? []).map(({ correct, ...choice }) => choice),
      })
    ),
  });

  // Editors get the full quiz, plus the same flag students get
  const forEditor = (quiz) => ({
    ...quiz,
    requiresAccessCode: Boolean(quiz.accessCode),
  });

  const findQuizzesForCourse = async (req, res) => {
    const { courseId } = req.params;
    const editor = canEdit(req);
    const quizzes = await dao.findQuizzesForCourse(courseId, {
      publishedOnly: !editor,
    });
    res.json(quizzes.map(editor ? forEditor : withoutAnswers));
  };

  const findQuizById = async (req, res) => {
    const quiz = await dao.findQuizById(req.params.quizId);
    const editor = canEdit(req);
    if (!quiz || (!quiz.published && !editor)) {
      res.sendStatus(404);
      return;
    }
    res.json(editor ? forEditor(quiz) : withoutAnswers(quiz));
  };

  const createQuizForCourse = async (req, res) => {
    if (!requireEditor(req, res)) return;
    const { courseId } = req.params;
    const { _id, ...fields } = req.body ?? {};
    const quiz = await dao.createQuiz({ ...fields, course: courseId });
    res.json(quiz);
  };

  const updateQuiz = async (req, res) => {
    if (!requireEditor(req, res)) return;
    const { quizId } = req.params;
    const { _id, course, ...updates } = req.body ?? {};
    const status = await dao.updateQuiz(quizId, updates);
    if (status.matchedCount === 0) {
      res.sendStatus(404);
      return;
    }
    res.json(await dao.findQuizById(quizId));
  };

  const deleteQuiz = async (req, res) => {
    if (!requireEditor(req, res)) return;
    const { quizId } = req.params;
    const status = await dao.deleteQuiz(quizId);
    if (status.deletedCount === 0) {
      res.sendStatus(404);
      return;
    }
    await attemptsDao.deleteAttemptsForQuiz(quizId);
    res.send(status);
  };

  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:courseId/quizzes", createQuizForCourse);
  app.get("/api/quizzes/:quizId", findQuizById);
  app.put("/api/quizzes/:quizId", updateQuiz);
  app.delete("/api/quizzes/:quizId", deleteQuiz);
}
