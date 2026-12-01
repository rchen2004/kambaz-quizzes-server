import mongoose from "mongoose";
import model from "./model";

export default function TodoRoutes(app) {
  app.get("/lab6/todos", async (req, res) => {
    const filter = req.query.completed === "true" ? { completed: true } : {};
    res.json(await model.find(filter));
  });

  app.get("/lab6/todos/:id", async (req, res) => {
    const todo = mongoose.isValidObjectId(req.params.id) ? await model.findById(req.params.id) : null;
    if (!todo) {
      res.sendStatus(404);
      return;
    }
    res.json(todo);
  });

  app.post("/lab6/todos", async (req, res) => {
    const { title, completed } = req.body;
    res.json(await model.create({ title, completed }));
  });

  app.put("/lab6/todos/:id", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.sendStatus(404);
      return;
    }
    const updates: Record<string, unknown> = {};
    if (req.body.title !== undefined) updates.title = req.body.title;
    if (req.body.completed !== undefined) updates.completed = req.body.completed;
    res.send(await model.updateOne({ _id: req.params.id }, { $set: updates }));
  });

  app.delete("/lab6/todos/:id", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.sendStatus(404);
      return;
    }
    res.send(await model.deleteOne({ _id: req.params.id }));
  });
}
