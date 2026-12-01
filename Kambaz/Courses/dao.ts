import { v4 as uuidv4 } from "uuid";
import model from "./model";
import EnrollmentsDao from "../Enrollments/dao";

export default function CoursesDao() {
  const enrollmentsDao = EnrollmentsDao();

  const findAllCourses = () => model.find();

  function findCourseById(courseId) {
    return model.findById(courseId);
  }

  const findCoursesForEnrolledUser = async (userId) =>
    model.find({ _id: { $in: await enrollmentsDao.findCourseIdsForUser(userId) } });
  
  function createCourse(course) {
    const newCourse = { ...course, _id: uuidv4() };
    return model.create(newCourse);
  }

  function deleteCourse(courseId) {
    return model.deleteOne({ _id: courseId });
  }

  function updateCourse(courseId, courseUpdates) {
    return model.updateOne({ _id: courseId }, { $set: courseUpdates });
  }

  return { findAllCourses, findCoursesForEnrolledUser, createCourse, deleteCourse, updateCourse, findCourseById };
}
