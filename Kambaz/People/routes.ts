import PeopleDao from "./dao";

export default function PeopleRoutes(app) {
  const dao = PeopleDao();

  const isFaculty = (req) => req.session["currentUser"]?.role === "FACULTY";

  const findPeopleForCourse = async (req, res) => {
    res.json(await dao.findPeopleForCourse(req.params.cid));
  };

  const createPersonInCourse = async (req, res) => {
    if (!isFaculty(req)) {
      res.sendStatus(403);
      return;
    }
    if (await dao.findPersonByUsername(req.body.username)) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    res.json(await dao.createPersonInCourse(req.body, req.params.cid));
  };

  const updatePerson = async (req, res) => {
    if (!isFaculty(req)) {
      res.sendStatus(403);
      return;
    }
    const { pid } = req.params;
    await dao.updatePerson(pid, req.body);
    const person = await dao.findPersonById(pid);
    if (!person) {
      res.sendStatus(404);
      return;
    }
    res.json(person);
  };

  const deletePerson = async (req, res) => {
    if (!isFaculty(req)) {
      res.sendStatus(403);
      return;
    }
    await dao.deletePerson(req.params.pid);
    res.sendStatus(200);
  };

  app.get("/api/courses/:cid/people", findPeopleForCourse);
  app.post("/api/courses/:cid/people", createPersonInCourse);
  app.put("/api/people/:pid", updatePerson);
  app.delete("/api/people/:pid", deletePerson);
}
