import express from "express";
import Result from "../models/Result.js";

const router = express.Router();

function runSimulation(algorithm, referenceString, frames) {
  let pageFaults = 0, hits = 0;
  let framesArr = [];
  const history = [];

  for (let i = 0; i < referenceString.length; i++) {
    const page = referenceString[i];
    if (framesArr.includes(page)) {
      hits++;
    } else {
      pageFaults++;
      if (framesArr.length < frames) {
        framesArr.push(page);
      } else {
        if (algorithm === "FIFO") {
          framesArr.shift();
        } else if (algorithm === "LRU") {
          // Evict least recently used
          const past = referenceString.slice(0, i).reverse();
          let leastUsed = framesArr[0], maxIdx = -1;
          for (const f of framesArr) {
            const idx = past.indexOf(f);
            if (idx === -1 || idx > maxIdx) { leastUsed = f; maxIdx = idx; }
          }
          framesArr.splice(framesArr.indexOf(leastUsed), 1);
        } else if (algorithm === "OPT") {
          // Evict farthest next used
          const future = referenceString.slice(i + 1);
          let farthest = -1, victim = framesArr[0];
          for (const f of framesArr) {
            const idx = future.indexOf(f);
            if (idx === -1) { victim = f; break; }
            if (idx > farthest) { farthest = idx; victim = f; }
          }
          framesArr.splice(framesArr.indexOf(victim), 1);
        }
        framesArr.push(page);
      }
    }
    history.push([...framesArr]);
  }

  const hitRatio = (hits / referenceString.length) * 100;
  return { algorithm, frames, referenceString, pageFaults, hits, hitRatio, history };
}

// POST /api/simulator/run
router.post("/run", async (req, res) => {
  const { algorithm, frames, referenceString } = req.body;
  const result = runSimulation(algorithm, referenceString, frames);
  const saved = await Result.create(result);
  res.json(saved);
});

// GET /api/simulator/results
router.get("/results", async (req, res) => {
  const results = await Result.find().sort({ date: -1 });
  res.json(results);
});

export default router;
