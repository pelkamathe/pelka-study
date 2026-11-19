
import { PDFParse } from "pdf-parse";

export const extraireTextePDF = async (fichierBuffer) => {
  let parseur;

  try {
    parseur = new PDFParse({
      data: fichierBuffer
    });

    const resultat = await parseur.getText();

    const texte = resultat.text
      .replace(/\s+/g, " ")
      .trim();

    if (!texte) {
      throw new Error(
        "Aucun texte n'a été trouvé dans ce fichier PDF."
      );
    }

    return {
      texte,
      nombrePages: resultat.total
    };

  } catch (erreur) {
    console.error("Erreur extraction PDF :", erreur);

    throw new Error(
      erreur.message || "Impossible d'extraire le texte du PDF."
    );

  } finally {
    if (parseur) {
      await parseur.destroy();
    }
  }
};
