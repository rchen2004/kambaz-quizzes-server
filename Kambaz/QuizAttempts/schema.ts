import mongoose from "mongoose";

// `answer` is a choice _id (multiple choice), a boolean (true/false) or text (fill in the blank)
const answerSchema = new mongoose.Schema(
  {
    question: String, // question _id
    answer: mongoose.Schema.Types.Mixed,
    correct: Boolean,
    pointsEarned: Number,
    // The answer key at submission time: the correct choice _id, the
    // true/false answer, or the list of accepted blanks. Routes remove it
    // unless the quiz's showCorrectAnswers setting allows it.
    correctAnswer: mongoose.Schema.Types.Mixed,
  },
  { _id: false }
);

// A student's submitted attempt. Scores are saved when it's submitted, so
// editing the quiz later doesn't change past attempts
const attemptSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: { type: String, ref: "QuizModel", required: true },
    course: { type: String, ref: "CourseModel", required: true },
    user: { type: String, ref: "UserModel", required: true },
    attemptNumber: Number,
    answers: { type: [answerSchema], default: [] },
    score: Number,
    totalPoints: Number,
    submittedAt: { type: Date, default: Date.now },
  },
  { collection: "quizAttempts" }
);

export default attemptSchema;
