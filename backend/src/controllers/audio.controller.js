import { genererAudioPython } from '../services/audio.service.js'

export const genererAudio = async (req, res) => {
  try {
    const { texte, voix, vitesse } = req.body

    // Vérifier le texte
    if (!texte || typeof texte !== 'string' || !texte.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir un texte valide.',
      })
    }

    // Limiter la taille du texte
    if (texte.length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Le texte ne doit pas dépasser 5000 caractères.',
      })
    }

    // Appeler le service Python
    const audio = await genererAudioPython({
      texte,
      voix,
      vitesse,
    })

    res.setHeader('Content-Type', 'audio/mpeg')
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="PelkaStudy.mp3"'
    )

    return res.status(200).send(audio)
  } catch (erreur) {
    console.error('Erreur dans le contrôleur audio :', erreur)

    return res.status(500).json({
      success: false,
      message: erreur.message,
    })
  }
}

/*
} catch (erreur) {
  console.error("Erreur dans le contrôleur audio :", erreur);

  return res.status(500).json({
    success: false,
    message: erreur.message
  });
}
*/
