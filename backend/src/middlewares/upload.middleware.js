
import multer from "multer";

const stockage = multer.memoryStorage();

const filtrePDF = (req, fichier, callback) => {
  if (
    fichier.mimetype !== "application/pdf" &&
    !fichier.originalname.toLowerCase().endsWith(".pdf")
  ) {
    return callback(
      new Error("Veuillez sélectionner un fichier PDF.")
    );
  }

  callback(null, true);
};

const uploadPDF = multer({
  storage: stockage,
  fileFilter: filtrePDF,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

export default uploadPDF;
