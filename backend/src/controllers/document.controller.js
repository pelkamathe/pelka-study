import { extraireTextePDF } from '../services/pdf.service.js'
import { genererAudioPython } from '../services/audio.service.js'
export const analyserPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez importer un fichier PDF.',
      })
    }

    const resultat = await extraireTextePDF(req.file.buffer)

    return res.status(200).json({
      success: true,
      message: 'PDF analysé avec succès.',
      document: {
        nom: req.file.originalname,
        nombrePages: resultat.nombrePages,
        nombreCaracteres: resultat.texte.length,
        texte: resultat.texte,
      },
    })
  } catch (erreur) {
    console.error('Erreur analyse PDF :', erreur)

    return res.status(500).json({
      success: false,
      message: erreur.message,
    })
  }
}

export const convertirPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez importer un fichier PDF.',
      })
    }

    // 1. Extraction du texte
    const resultat = await extraireTextePDF(req.file.buffer)

    // 2. Vérification de la longueur
    if (resultat.texte.length > 5000) {
      return res.status(413).json({
        success: false,
        message:
          'Ce document dépasse actuellement la limite de 5000 caractères.',
      })
    }

    // 3. Génération audio avec Python
    const audio = await genererAudioPython({
      texte: resultat.texte,
      voix: req.body.voix || 'fr-FR-DeniseNeural',
      vitesse: req.body.vitesse || '+0%',
    })

    // 4. Retourner le fichier MP3
    res.setHeader('Content-Type', 'audio/mpeg')
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="PelkaStudy.mp3"'
    )

    return res.status(200).send(audio)
  } catch (erreur) {
    console.error('Erreur conversion PDF :', erreur)

    return res.status(500).json({
      success: false,
      message: erreur.message,
    })
  }
}
