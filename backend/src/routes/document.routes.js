
import express from "express";
import uploadPDF from "../middlewares/upload.middleware.js";

import {
  analyserPDF,
  convertirPDF
} from "../controllers/document.controller.js";

const router = express.Router();

router.post(
  "/analyser",
  uploadPDF.single("fichier"),
  analyserPDF
);

router.post(
  "/convertir",
  uploadPDF.single("fichier"),
  convertirPDF
);

export default router;
