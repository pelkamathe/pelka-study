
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
    const texte = resultat.texte.trim()

    if (!texte) {
      return res.status(400).json({
        success: false,
        message: 'Aucun texte exploitable trouvé dans ce PDF.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'PDF analysé avec succès.',
      document: {
        nom: req.file.originalname,
        nombrePages: resultat.nombrePages,
        nombreCaracteres: texte.length,
        texte,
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
    const texte = resultat.texte.trim()

    // 2. Vérification du contenu
    if (!texte) {
      return res.status(400).json({
        success: false,
        message: 'Aucun texte exploitable trouvé dans ce PDF.',
      })
    }

    // 3. Vérification de la longueur
    if (texte.length > 5000) {
      return res.status(413).json({
        success: false,
        message: 'Ce document dépasse actuellement la limite de 5000 caractères.',
      })
    }

    // 4. Génération audio avec Python
    const audio = await genererAudioPython({
      texte,
      voix: req.body.voix || 'fr-FR-DeniseNeural',
      vitesse: req.body.vitesse || '+0%',
    })

    // 5. Retourner le fichier MP3
    res.setHeader('Content-Type', 'audio/mpeg')
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="PelkaStudy.mp3"'
    )
    res.setHeader('Content-Length', audio.length)

    return res.status(200).send(audio)

  } catch (erreur) {
    console.error('Erreur conversion PDF :', erreur)

    return res.status(500).json({
      success: false,
      message: erreur.message || 'Une erreur est survenue pendant la conversion.',
    })
  }
}
