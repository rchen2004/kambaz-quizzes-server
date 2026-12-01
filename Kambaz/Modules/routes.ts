import ModulesDao from "./dao";

export default function ModuleRoutes(app) {
  const dao = ModulesDao();

  const findModulesForCourse = async (req, res) => {
    const { courseId } = req.params;
    const modules = await dao.findModulesForCourse(courseId);
    res.json(modules);
  };

  const createModuleForCourse = async (req, res) => {
		const { courseId } = req.params;
		const module = { ...req.body, course: courseId };
		const newModule = await dao.createModule(module);
		res.json(newModule);
	};

  const deleteModule = async (req, res) => {
    const status = await dao.deleteModule(req.params.moduleId);
    res.send(status);
  };

  const updateModule = async (req, res) => {
    const status = await dao.updateModule(
      req.params.moduleId,
      req.body,
    );
    res.send(status);
  };

	app.delete("/api/modules/:moduleId", deleteModule);
	app.post("/api/courses/:courseId/modules", createModuleForCourse);
	app.get("/api/courses/:courseId/modules", findModulesForCourse);
	app.put("/api/modules/:moduleId", updateModule);
	
}