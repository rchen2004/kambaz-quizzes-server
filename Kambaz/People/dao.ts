import { v4 as uuidv4 } from "uuid";
import userModel from "../Users/model";
import enrollmentModel from "../Enrollments/model";

export default function PeopleDao() {
  const findPeopleForCourse = async (courseId) => {
    const enrollments = await enrollmentModel.find({ course: courseId }).populate("user");
    return enrollments.map((enrollment) => enrollment.user).filter(Boolean);
  };

  const findPersonById = (personId) => userModel.findById(personId);

  const findPersonByUsername = (username) => userModel.findOne({ username });

  const createPersonInCourse = async (person, courseId) => {
    const newPerson = await userModel.create({
      ...person,
      password: person.password || "password",
      _id: uuidv4(),
    });
    await enrollmentModel.create({
      _id: `${newPerson._id}-${courseId}`,
      user: newPerson._id,
      course: courseId,
    });
    return newPerson;
  };

  const updatePerson = (personId, person) =>
    userModel.updateOne({ _id: personId }, { $set: person });

  const deletePerson = async (personId) => {
    await enrollmentModel.deleteMany({ user: personId });
    return userModel.deleteOne({ _id: personId });
  };

  return {
    findPeopleForCourse, findPersonById, findPersonByUsername,
    createPersonInCourse, updatePerson, deletePerson,
  };
}
