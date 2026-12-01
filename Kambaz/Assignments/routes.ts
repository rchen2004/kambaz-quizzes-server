import AssignmentsDao from "./dao";

export default function AssignmentRoutes(app) {
  const dao = AssignmentsDao();

  const findAssignmentsForCourse = async (req, res) => {
    const { courseId } = req.params;
    res.json(await dao.findAssignmentsForCourse(courseId));
  };

  const createAssignmentForCourse = async (req, res) => {
    const { courseId } = req.params;
    const { _id, ...fields } = req.body;
    const newAssignment = await dao.createAssignment({ ...fields, course: courseId });
    res.json(newAssignment);
  };

  const deleteAssignment = async (req, res) => {
    const { assignmentId } = req.params;
    const status = await dao.deleteAssignment(assignmentId);
    res.send(status);
  };

  const updateAssignment = async (req, res) => {
    const { assignmentId } = req.params;
    const { _id, course, ...updates } = req.body;
    const status = await dao.updateAssignment(assignmentId, updates);
    if (status.matchedCount === 0) {
      res.sendStatus(404);
      return;
    }
    res.send(status);
  };

  app.delete("/api/assignments/:assignmentId", deleteAssignment);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.put("/api/assignments/:assignmentId", updateAssignment);
}
