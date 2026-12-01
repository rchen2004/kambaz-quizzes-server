import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: String,
  completed: { type: Boolean, default: false },
},
{ collection: "todos" });
export default schema;
