
import { useState, useEffect } from 'react'

import {
  FileText,
  UploadCloud,
  Music2,
  X,
  Download,
  LoaderCircle,
} from 'lucide-react'

import { VOIX_PAR_DEFAUT } from '../../data/voix'
import { useNotifications } from '../../context/NotificationContext'

import './ImportationPDF.css'
import Header from '../Header/Header'

// Adresse du backend Express
const API_URL = import.meta.env.VITE_API_URL

function ImportationPDF() {
  const [fichier, setFichier] = useState(null)
  const [chargement, setChargement] = useState(false)
  const [audioUrl, setAudioUrl] = useState(null)
  const [erreur, setErreur] = useState('')

  const { ajouterNotification } = useNotifications()

  const voixChoisie =
    localStorage.getItem('voixChoisie') || VOIX_PAR_DEFAUT

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl)
      }
    }
  }, [audioUrl])

  const selectionnerFichier = event => {
    const document = event.target.files[0]

    setErreur('')
    setAudioUrl(null)

    if (!document) return

    if (
      document.type !== 'application/pdf' &&
      !document.name.toLowerCase().endsWith('.pdf')
    ) {
      setErreur('Veuillez sélectionner un fichier PDF.')
      setFichier(null)
      return
    }

    if (document.size > 10 * 1024 * 1024) {
      setErreur('Le fichier ne doit pas dépasser 10 Mo.')
      setFichier(null)
      return
    }

    setFichier(document)
  }

  const supprimerFichier = () => {
    setFichier(null)
    setAudioUrl(null)
    setErreur('')

    const input = document.getElementById('fichier-pdf')

    if (input) input.value = ''
  }

  const convertirEnAudio = async () => {
    if (!fichier) {
      setErreur("Veuillez d'abord sélectionner un fichier PDF.")
      return
    }

    if (!API_URL) {
      setErreur("L'adresse du serveur n'est pas configurée.")
      return
    }

    const nomFichier = fichier.name

    setChargement(true)
    setErreur('')
    setAudioUrl(null)

    ajouterNotification({
      titre: 'Conversion en cours',
      message: `Le document « ${nomFichier} » est en cours de conversion.`,
      type: 'info',
    })

    try {
      const formulaire = new FormData()

      formulaire.append('fichier', fichier)
      formulaire.append('voix', voixChoisie)

      const adresseAPI = `${API_URL.replace(/\/$/, '')}/api/documents/convertir`

      const reponse = await fetch(adresseAPI, {
        method: 'POST',
        body: formulaire,
      })

      if (!reponse.ok) {
        let message = 'La conversion a échoué.'

        try {
          const resultat = await reponse.json()
          message = resultat.message || resultat.detail || message
        } catch {
          // Réponse non JSON
        }

        throw new Error(message)
      }

      const audio = await reponse.blob()

      if (!audio.size) {
        throw new Error('Le fichier audio généré est vide.')
      }

      const nouvelleUrl = URL.createObjectURL(audio)

      setAudioUrl(nouvelleUrl)

      ajouterNotification({
        titre: 'Conversion réussie !',
        message: `Votre document « ${nomFichier} » a été converti en audio avec succès. Votre fichier est prêt à être téléchargé.`,
        type: 'success',
      })

    } catch (error) {
      console.error('Erreur de conversion :', error)

      setErreur(
        error.message || 'Impossible de contacter le serveur.'
      )

      ajouterNotification({
        titre: 'Échec de conversion',
        message: `La conversion du document « ${nomFichier} » a échoué. ${error.message || 'Veuillez réessayer.'}`,
        type: 'error',
      })

    } finally {
      setChargement(false)
    }
  }

  return (
    <>
      <Header />

      <section className='section-importation'>
        <div className='conteneur-importation'>

          <div className='entete-importation'>
            <h2>
              Transformez vos cours en <span>expérience audio.</span>
            </h2>

            <p>
              Importez votre document PDF et laissez PelkaStudy le transformer
              en une expérience d'écoute agréable.
            </p>
          </div>

          <div className='carte-importation'>

            <label htmlFor='fichier-pdf' className='zone-depot'>
              <input
                type='file'
                id='fichier-pdf'
                accept='.pdf,application/pdf'
                onChange={selectionnerFichier}
                hidden
              />

              <div className='icone-importation'>
                <UploadCloud size={32} />
              </div>

              <h3>Déposez votre cours ici</h3>
              <p>ou cliquez pour parcourir vos fichiers</p>

              <span className='format-fichier'>
                PDF uniquement · 10 Mo maximum
              </span>
            </label>

            {fichier && (
              <div className='fichier-selectionne'>
                <FileText size={25} />

                <div className='informations-fichier'>
                  <strong>{fichier.name}</strong>
                  <span>
                    {(fichier.size / (1024 * 1024)).toFixed(2)} Mo
                  </span>
                </div>

                <button
                  type='button'
                  onClick={supprimerFichier}
                  aria-label='Supprimer le fichier'
                  disabled={chargement}
                >
                  <X size={20} />
                </button>
              </div>
            )}

            <div className='option-musique'>
              <Music2 size={20} />
              <span>
                Votre cours sera accompagné d'une musique douce.
              </span>
            </div>

            {erreur && (
              <p className='message-erreur'>{erreur}</p>
            )}

            <button
              className='bouton-conversion'
              disabled={!fichier || chargement}
              onClick={convertirEnAudio}
              type='button'
            >
              {chargement ? (
                <>
                  <LoaderCircle className='icone-chargement' size={20} />
                  Conversion en cours...
                </>
              ) : (
                'Convertir en audio'
              )}
            </button>

            {audioUrl && (
              <div className='resultat-audio'>
                <h3>Votre audio est prêt !</h3>

                <audio controls src={audioUrl}>
                  Votre navigateur ne supporte pas la lecture audio.
                </audio>

                <a
                  href={audioUrl}
                  download='PelkaStudy.mp3'
                  className='bouton-telechargement'
                >
                  <Download size={19} />
                  Télécharger mon audio
                </a>
              </div>
            )}

          </div>
        </div>
      </section>
    </>
  )
}

export default ImportationPDF
