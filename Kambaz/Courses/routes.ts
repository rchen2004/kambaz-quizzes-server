import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import ModulesDao from "../Modules/dao";
import AssignmentsDao from "../Assignments/dao";
import QuizzesDao from "../Quizzes/dao";
import QuizAttemptsDao from "../QuizAttempts/dao";

export default function CourseRoutes(app) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();
  const modulesDao = ModulesDao();
  const assignmentsDao = AssignmentsDao();
  const quizzesDao = QuizzesDao();
  const quizAttemptsDao = QuizAttemptsDao();
  
  const findAllCourses = async (req, res) => {
    res.json(await dao.findAllCourses());
  };

  const findCoursesForEnrolledUser = async (req, res) => {
    let { userId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    res.json(await enrollmentsDao.findCoursesForUser(userId));
  };

  const createCourse = async (req, res) => {
    const newCourse = await dao.createCourse(req.body);
    const currentUser = req.session["currentUser"];
    if (currentUser) {
      await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    }
    res.json(newCourse);
  };

  const deleteCourse = async (req, res) => {
    const { courseId } = req.params;
    await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
    await modulesDao.deleteModulesForCourse(courseId);
    await assignmentsDao.deleteAssignmentsForCourse(courseId);
    await quizzesDao.deleteQuizzesForCourse(courseId);
    await quizAttemptsDao.deleteAttemptsForCourse(courseId);
    const status = await dao.deleteCourse(courseId);
    res.send(status);
  };

  const updateCourse = async (req, res) => {
    const { courseId } = req.params;
    const courseUpdates = req.body;
    const status = await dao.updateCourse(courseId, courseUpdates);
    res.send(status);
  };

  const findCourseById = async (req, res) => {
    const course = await dao.findCourseById(req.params.courseId);
    res.json(course);
  };
  
  app.post("/api/courses", createCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
  app.get("/api/courses", findAllCourses);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.get("/api/courses/:courseId", findCourseById);
}