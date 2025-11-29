import mongoose from "mongoose";

const resultSchema = new mongoose.Schema({
  algorithm: String,
  frames: Number,
  referenceString: [Number],
  pageFaults: Number,
  hits: Number,
  hitRatio: Number,
  date: { type: Date, default: Date.now }
});

const Result = mongoose.model("Result", resultSchema);
export default Result;
