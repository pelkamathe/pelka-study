
import { useEffect, useRef, useState } from 'react'

import {
  Check,
  Play,
  Pause,
  LoaderCircle,
  Headphones,
} from 'lucide-react'

import Header from '../components/Header/Header'
import './Bibliotheque.css'

const VOIX_PAR_DEFAUT = 'fr-FR-DeniseNeural'

const TEXTE_DEMONSTRATION =
  "Bonjour et bienvenue sur Pel-Study. Je suis votre voix d'accompagnement pour rendre vos révisions plus simples et agréables."

const PAYS = {
  BE: 'Belgique',
  FR: 'France',
  CA: 'Canada',
  CH: 'Suisse',
  LU: 'Luxembourg',
}

function Bibliotheque() {
  const [voixDisponibles, setVoixDisponibles] = useState([])

  const [voixChoisie, setVoixChoisie] = useState(
    () => localStorage.getItem('voixChoisie') || VOIX_PAR_DEFAUT
  )

  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [erreurAudio, setErreurAudio] = useState('')

  const [voixEnCours, setVoixEnCours] = useState(null)
  const [lecture, setLecture] = useState(false)
  const [chargementAudio, setChargementAudio] = useState(false)

  const [progression, setProgression] = useState(0)
  const [tempsEcoule, setTempsEcoule] = useState(0)
  const [duree, setDuree] = useState(0)

  const audioRef = useRef(null)
  const urlAudioRef = useRef(null)
  const requeteAudioRef = useRef(0)

  // Récupération des voix disponibles
  useEffect(() => {
    const recupererVoix = async () => {
      try {
        const reponse = await fetch('http://localhost:8000/voices')

        if (!reponse.ok) {
          throw new Error('Impossible de récupérer les voix.')
        }

        const resultat = await reponse.json()

        setVoixDisponibles(resultat.voix || [])
      } catch (error) {
        console.error('Erreur de récupération des voix :', error)

        setErreur(
          'Impossible de charger les voix.'
        )
      } finally {
        setChargement(false)
      }
    }

    recupererVoix()

    return () => {
      requeteAudioRef.current += 1

      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }

      if (urlAudioRef.current) {
        URL.revokeObjectURL(urlAudioRef.current)
        urlAudioRef.current = null
      }
    }
  }, [])

  // Sélection de la voix
  const choisirVoix = identifiant => {
    setVoixChoisie(identifiant)

    localStorage.setItem('voixChoisie', identifiant)
  }

  // Récupération du nom de la voix
  const obtenirNom = identifiant => {
    const correspondance = identifiant.match(/\(([^,]+),\s*([^)]+)\)/)

    if (correspondance) {
      return correspondance[2]
    }

    const nomNeural = identifiant.match(/-([A-Za-z]+)Neural$/)

    if (nomNeural) {
      return nomNeural[1]
    }

    return identifiant
  }

  // Récupération du pays
  const obtenirPays = langue => {
    const codePays = String(langue || '').split('-')[1]?.toUpperCase()

    return PAYS[codePays] || codePays || 'Non précisé'
  }

  // Traduction du genre
  const obtenirGenre = genre => {
    if (genre?.toLowerCase() === 'female') {
      return 'Féminine'
    }

    if (genre?.toLowerCase() === 'male') {
      return 'Masculine'
    }

    return genre || 'Non précisé'
  }

  // Formatage de la durée
  const formaterTemps = secondes => {
    if (!Number.isFinite(secondes)) {
      return '0:00'
    }

    const minutes = Math.floor(secondes / 60)
    const secondesRestantes = Math.floor(secondes % 60)

    return `${minutes}:${String(secondesRestantes).padStart(2, '0')}`
  }

  // Arrêt de la lecture actuelle
  const arreterLecture = () => {
    requeteAudioRef.current += 1

    if (audioRef.current) {
      audioRef.current.pause()

      audioRef.current.onended = null
      audioRef.current.ontimeupdate = null
      audioRef.current.onloadedmetadata = null
      audioRef.current.onerror = null

      audioRef.current = null
    }

    if (urlAudioRef.current) {
      URL.revokeObjectURL(urlAudioRef.current)
      urlAudioRef.current = null
    }

    setVoixEnCours(null)
    setLecture(false)
    setChargementAudio(false)

    setProgression(0)
    setTempsEcoule(0)
    setDuree(0)
  }

  // Lecture d'un extrait vocal
  const lireExtrait = async identifiant => {
    setErreurAudio('')

    // Pause ou reprise de la même voix
    if (voixEnCours === identifiant && audioRef.current) {
      const audio = audioRef.current

      try {
        if (audio.paused) {
          if (audio.ended) {
            audio.currentTime = 0
          }

          await audio.play()
          setLecture(true)
        } else {
          audio.pause()
          setLecture(false)
        }
      } catch (error) {
        console.error('Erreur de lecture :', error)
        setErreurAudio('Impossible de démarrer la lecture.')
      }

      return
    }

    // Arrêter la voix précédente
    arreterLecture()

    const identifiantRequete = ++requeteAudioRef.current

    setVoixEnCours(identifiant)
    setChargementAudio(true)

    try {
      const reponse = await fetch('http://localhost:8000/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          texte: TEXTE_DEMONSTRATION,
          voix: identifiant,
          vitesse: '+0%',
        }),
      })

      if (!reponse.ok) {
        const resultat = await reponse.json().catch(() => null)

        throw new Error(
          resultat?.detail || "Impossible de générer l'extrait audio."
        )
      }

      const fichierAudio = await reponse.blob()

      // Vérifier que la demande est toujours actuelle
      if (identifiantRequete !== requeteAudioRef.current) {
        return
      }

      const urlAudio = URL.createObjectURL(fichierAudio)

      urlAudioRef.current = urlAudio

      const audio = new Audio(urlAudio)

      audioRef.current = audio

      // Mise à jour de la progression
      audio.ontimeupdate = () => {
        if (!audio.duration || !Number.isFinite(audio.duration)) {
          return
        }

        setTempsEcoule(audio.currentTime)

        setDuree(audio.duration)

        setProgression(
          (audio.currentTime / audio.duration) * 100
        )
      }

      // Récupération de la durée
      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration)) {
          setDuree(audio.duration)
        }
      }

      // Fin de lecture
      audio.onended = () => {
        setLecture(false)
        setProgression(100)
      }

      // Erreur de lecture
      audio.onerror = () => {
        setErreurAudio(
          "Une erreur est survenue pendant la lecture de l'extrait."
        )

        setLecture(false)
      }

      await audio.play()

      setLecture(true)

    } catch (error) {
      console.error('Erreur audio :', error)

      if (identifiantRequete === requeteAudioRef.current) {
        setErreurAudio(
          error.message || "Impossible de lire cet extrait."
        )

        setVoixEnCours(null)
      }
    } finally {
      if (identifiantRequete === requeteAudioRef.current) {
        setChargementAudio(false)
      }
    }
  }

  // Déplacement dans la progression audio
  const deplacerLecture = valeur => {
    if (!audioRef.current || !duree) {
      return
    }

    const nouveauTemps = (Number(valeur) / 100) * duree

    audioRef.current.currentTime = nouveauTemps

    setTempsEcoule(nouveauTemps)
    setProgression(Number(valeur))
  }

  return (
    <>
      <Header />

      <main className="page-bibliotheque">

        <div className="conteneur-bibliotheque">

          {/* En-tête */}
          <div className="entete-bibliotheque">

            <span className="surtitre-bibliotheque">
              PERSONNALISEZ VOTRE ÉCOUTE
            </span>

            <h1>Bibliothèque de voix</h1>

            <p>
              Découvrez les voix disponibles et choisissez celle qui
              vous accompagnera pendant vos révisions.
            </p>

          </div>

          {/* Chargement */}
          {chargement && (
            <div className="etat-bibliotheque">

              <LoaderCircle
                className="icone-chargement"
                size={24}
              />

              Chargement des voix...

            </div>
          )}

          {/* Erreur de chargement */}
          {erreur && (
            <p className="message-erreur">
              {erreur}
            </p>
          )}

          {/* Bibliothèque */}
          {!chargement && !erreur && (
            <>

              <div className="entete-grille-voix">

                <h2>Voix disponibles</h2>

                <span>
                  {voixDisponibles.length} voix
                </span>

              </div>

              <div className="grille-voix">

                {voixDisponibles.map(voix => {

                  const selectionnee = voixChoisie === voix.nom

                  const enCours = voixEnCours === voix.nom

                  const nom = obtenirNom(voix.nom)

                  const initiales = nom
                    .split(' ')
                    .map(partie => partie[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()

                  return (

                    <article
                      key={voix.nom}
                      className={`carte-voix ${
                        selectionnee ? 'carte-voix--active' : ''
                      }`}
                    >

                      {/* Avatar */}
                      <div className="haut-carte-voix">

                        <div className="avatar-voix">
                          {initiales}
                        </div>

                        {selectionnee && (
                          <span className="badge-selection">

                            <Check size={13} />

                            Sélectionnée

                          </span>
                        )}

                      </div>

                      {/* Informations */}
                      <div className="informations-voix">

                        <h2>{nom}</h2>

                        <p>
                          Français · {obtenirPays(voix.langue)}
                        </p>

                        <span className="genre-voix">
                          {obtenirGenre(voix.genre)}
                        </span>

                      </div>

                      {/* Lecteur audio */}
                      <div className="lecteur-extrait">

                        <button
                          type="button"
                          className="bouton-lecture"
                          onClick={() => lireExtrait(voix.nom)}
                          disabled={chargementAudio && enCours}
                          aria-label={
                            enCours && lecture
                              ? 'Mettre en pause'
                              : 'Écouter un extrait'
                          }
                        >

                          {chargementAudio && enCours ? (

                            <LoaderCircle
                              size={18}
                              className="icone-chargement"
                            />

                          ) : enCours && lecture ? (

                            <Pause
                              size={18}
                              fill="currentColor"
                            />

                          ) : (

                            <Play
                              size={18}
                              fill="currentColor"
                            />

                          )}

                        </button>

                        {/* Onde audio */}
                        <div className="zone-onde-audio">

                          <div className="onde-audio">

                            {Array.from({ length: 32 }, (_, index) => (

                              <span
                                key={index}
                                className={
                                  enCours && lecture
                                    ? 'barre-audio barre-audio--animee'
                                    : 'barre-audio'
                                }
                                style={{
                                  height: `${15 + ((index * 17) % 23)}px`,

                                  background:
                                    enCours &&
                                    progression > (index / 32) * 100
                                      ? '#5269e8'
                                      : '#dce5df',
                                }}
                              />

                            ))}

                          </div>

                          {/* Progression */}
                          <div className="progression-audio">

                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={enCours ? progression : 0}
                              onChange={event =>
                                deplacerLecture(event.target.value)
                              }
                              disabled={!enCours || !duree}
                              aria-label="Progression de l'extrait"
                              style={{
                                '--progression': `${
                                  enCours ? progression : 0
                                }%`,
                              }}
                            />

                          </div>

                        </div>

                        {/* Durée */}
                        <span className="temps-audio">

                          {enCours
                            ? formaterTemps(tempsEcoule)
                            : '0:00'}

                          {' / '}

                          {enCours
                            ? formaterTemps(duree)
                            : '--:--'}

                        </span>

                      </div>

                      {/* Erreur audio */}
                      {enCours && erreurAudio && (
                        <p className="message-erreur">
                          {erreurAudio}
                        </p>
                      )}

                      {/* Sélection */}
                      <button
                        type="button"
                        className="bouton-choix-voix"
                        onClick={() => choisirVoix(voix.nom)}
                      >

                        {selectionnee ? (

                          <>
                            <Check size={17} />
                            Voix sélectionnée
                          </>

                        ) : (

                          'Choisir cette voix'

                        )}

                      </button>

                    </article>

                  )
                })}

              </div>

              {/* Aucune voix */}
              {voixDisponibles.length === 0 && (
                <p className="message-vide">
                  Aucune voix française disponible.
                </p>
              )}

              {/* Information */}
              <div className="information-selection">

                <Headphones size={19} />

                Votre voix sélectionnée sera utilisée lors de votre
                prochaine conversion.

              </div>

            </>
          )}

        </div>

      </main>
    </>
  )
}

export default Bibliotheque
