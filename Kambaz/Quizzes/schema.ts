import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

// One answer option of a multiple choice question. Exactly one choice per
// question should have correct: true.
const choiceSchema = new mongoose.Schema({
  _id: { type: String, default: uuidv4 },
  text: { type: String, default: "" },
  correct: { type: Boolean, default: false },
});

// Only the fields for the question's type are used:
//   MULTIPLE_CHOICE -> choices
//   TRUE_FALSE      -> correctAnswer
//   FILL_IN_BLANK   -> possibleAnswers
const questionSchema = new mongoose.Schema({
  _id: { type: String, default: uuidv4 },
  type: {
    type: String,
    enum: ["MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_IN_BLANK"],
    default: "MULTIPLE_CHOICE",
  },
  title: { type: String, default: "New Question" },
  points: { type: Number, default: 0 },
  question: { type: String, default: "" },
  choices: { type: [choiceSchema], default: [] },
  correctAnswer: { type: Boolean, default: true },
  possibleAnswers: { type: [String], default: [] },
});

const quizSchema = new mongoose.Schema(
  {
    _id: String,
    course: { type: String, ref: "CourseModel", required: true },
    title: { type: String, default: "Unnamed Quiz" },
    description: { type: String, default: "" },
    quizType: {
      type: String,
      enum: ["GRADED_QUIZ", "PRACTICE_QUIZ", "GRADED_SURVEY", "UNGRADED_SURVEY"],
      default: "GRADED_QUIZ",
    },
    // Sum of question points, recomputed by the dao whenever questions change
    points: { type: Number, default: 0 },
    assignmentGroup: {
      type: String,
      enum: ["QUIZZES", "EXAMS", "ASSIGNMENTS", "PROJECT"],
      default: "QUIZZES",
    },
    shuffleAnswers: { type: Boolean, default: true },
    timeLimit: { type: Number, default: 20 }, // minutes
    multipleAttempts: { type: Boolean, default: false },
    howManyAttempts: { type: Number, default: 1 },
    // If and when students see the answer key
    showCorrectAnswers: {
      type: String,
      enum: ["NEVER", "IMMEDIATELY", "AFTER_LAST_ATTEMPT", "AFTER_DUE_DATE"],
      default: "IMMEDIATELY",
    },
    accessCode: { type: String, default: "" },
    oneQuestionAtATime: { type: Boolean, default: true },
    webcamRequired: { type: Boolean, default: false },
    lockQuestionsAfterAnswering: { type: Boolean, default: false },
    dueDate: Date,
    availableDate: Date,
    untilDate: Date,
    published: { type: Boolean, default: false },
    questions: { type: [questionSchema], default: [] },
  },
  { collection: "quizzes" }
);

export default quizSchema;
