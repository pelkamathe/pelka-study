import express from "express";
import { genererAudio } from "../controllers/audio.controller.js";

const router = express.Router();

router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Les routes audio fonctionnent."
  });
});

router.post("/generate", genererAudio);

export default router;