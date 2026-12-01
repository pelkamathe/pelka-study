import { useEffect, useRef, useState } from 'react'
import {
  Check,
  Play,
  Pause,
  LoaderCircle,
  Headphones,
  Volume2,
} from 'lucide-react'
import Footer from '../components/Footer/Footer'
import Header from '../components/Header/Header'
import './Bibliotheque.css'

const TTS_API_URL = import.meta.env.VITE_TTS_API_URL || 'http://pelka-study-python.onrender.com'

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

const PHOTOS_FEMMES = [
  'https://randomuser.me/api/portraits/women/44.jpg',
  'https://randomuser.me/api/portraits/women/68.jpg',
  'https://randomuser.me/api/portraits/women/32.jpg',
  'https://randomuser.me/api/portraits/women/12.jpg',
]

const PHOTOS_HOMMES = [
  'https://randomuser.me/api/portraits/men/32.jpg',
  'https://randomuser.me/api/portraits/men/45.jpg',
  'https://randomuser.me/api/portraits/men/75.jpg',
  'https://randomuser.me/api/portraits/men/18.jpg',
]

function Bibliotheque() {
  const [voixDisponibles, setVoixDisponibles] = useState([])

  const [voixChoisie, setVoixChoisie] = useState(
    () => localStorage.getItem('voixChoisie') || VOIX_PAR_DEFAUT
  )

  const [texteTest, setTexteTest] = useState(TEXTE_DEMONSTRATION)

  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [erreurAudio, setErreurAudio] = useState('')

  const [lecture, setLecture] = useState(false)
  const [chargementAudio, setChargementAudio] = useState(false)

  const [progression, setProgression] = useState(0)
  const [tempsEcoule, setTempsEcoule] = useState(0)
  const [duree, setDuree] = useState(0)

  const audioRef = useRef(null)
  const urlAudioRef = useRef(null)
  const requeteAudioRef = useRef(0)
  const texteAudioRef = useRef('')

  // Récupération des voix
  useEffect(() => {
    const recupererVoix = async () => {
      try {
        const reponse = await fetch(`${TTS_API_URL}/voices`)

        if (!reponse.ok) {
          throw new Error('Impossible de récupérer les voix.')
        }

        const resultat = await reponse.json()
        setVoixDisponibles(resultat.voix || [])
      } catch (error) {
        console.error('Erreur de récupération des voix :', error)
        setErreur('Impossible de charger les voix.')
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

  // Sélection d'une voix
  const choisirVoix = identifiant => {
    setVoixChoisie(identifiant)
    localStorage.setItem('voixChoisie', identifiant)
    setErreurAudio('')
  }

  // Nom de la voix
  const obtenirNom = identifiant => {
    const correspondance = identifiant.match(/\(([^,]+),\s*([^)]+)\)/)

    if (correspondance) {
      return correspondance[2]
    }

    const nomNeural = identifiant.match(/-([A-Za-z]+)Neural$/)

    return nomNeural ? nomNeural[1] : identifiant
  }

  // Pays de la voix
  const obtenirPays = langue => {
    const codePays = String(langue || '')
      .split('-')[1]
      ?.toUpperCase()
    return PAYS[codePays] || codePays || 'Non précisé'
  }

  // Genre
  const obtenirGenre = genre => {
    if (genre?.toLowerCase() === 'female') return 'Féminine'
    if (genre?.toLowerCase() === 'male') return 'Masculine'
    return genre || 'Non précisé'
  }

  // Initiales
  const obtenirInitiales = nom =>
    nom
      .split(' ')
      .map(partie => partie[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

  // Photo selon le genre
  const obtenirPhoto = (genre, index) => {
    const photos =
      genre?.toLowerCase() === 'female' ? PHOTOS_FEMMES : PHOTOS_HOMMES

    return photos[index % photos.length]
  }

  // Formatage du temps
  const formaterTemps = secondes => {
    if (!Number.isFinite(secondes)) return '0:00'

    const minutes = Math.floor(secondes / 60)
    const secondesRestantes = Math.floor(secondes % 60)

    return `${minutes}:${String(secondesRestantes).padStart(2, '0')}`
  }

  // Arrêter le lecteur
  const arreterLecture = () => {
    requeteAudioRef.current += 1

    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }

    if (urlAudioRef.current) {
      URL.revokeObjectURL(urlAudioRef.current)
      urlAudioRef.current = null
    }

    texteAudioRef.current = ''

    setLecture(false)
    setChargementAudio(false)
    setProgression(0)
    setTempsEcoule(0)
    setDuree(0)
  }

  // Tester le texte avec la voix sélectionnée
  const testerVoix = async () => {
    const texte = texteTest.trim()

    if (!texte) {
      setErreurAudio('Veuillez saisir un texte à lire.')
      return
    }

    setErreurAudio('')

    // Pause ou reprise si le même texte est déjà chargé
    if (
      audioRef.current &&
      texteAudioRef.current === texte &&
      audioRef.current.dataset.voix === voixChoisie
    ) {
      try {
        if (audioRef.current.paused) {
          await audioRef.current.play()
          setLecture(true)
        } else {
          audioRef.current.pause()
          setLecture(false)
        }
      } catch (error) {
        console.error('Erreur de lecture :', error)
        setErreurAudio('Impossible de démarrer la lecture.')
      }

      return
    }

    arreterLecture()

    const identifiantRequete = ++requeteAudioRef.current

    setChargementAudio(true)

    try {
      const reponse = await fetch(`${TTS_API_URL}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          texte,
          voix: voixChoisie,
          vitesse: '+0%',
        }),
      })

      if (!reponse.ok) {
        const resultat = await reponse.json().catch(() => null)
        throw new Error(
          resultat?.detail || 'Impossible de générer le fichier audio.'
        )
      }

      const fichierAudio = await reponse.blob()

      if (identifiantRequete !== requeteAudioRef.current) return

      const urlAudio = URL.createObjectURL(fichierAudio)

      urlAudioRef.current = urlAudio

      const audio = new Audio(urlAudio)
      audio.dataset.voix = voixChoisie

      audioRef.current = audio
      texteAudioRef.current = texte

      audio.ontimeupdate = () => {
        if (!Number.isFinite(audio.duration)) return

        setTempsEcoule(audio.currentTime)
        setDuree(audio.duration)
        setProgression((audio.currentTime / audio.duration) * 100)
      }

      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration)) {
          setDuree(audio.duration)
        }
      }

      audio.onended = () => {
        setLecture(false)
        setProgression(100)
      }

      audio.onerror = () => {
        setErreurAudio('Une erreur est survenue pendant la lecture.')
        setLecture(false)
      }

      await audio.play()

      setLecture(true)
    } catch (error) {
      console.error('Erreur audio :', error)

      if (identifiantRequete === requeteAudioRef.current) {
        setErreurAudio(error.message || 'Impossible de lire cet extrait.')
      }
    } finally {
      if (identifiantRequete === requeteAudioRef.current) {
        setChargementAudio(false)
      }
    }
  }

  // Déplacement dans le lecteur
  const deplacerLecture = valeur => {
    if (!audioRef.current || !duree) return

    const nouveauTemps = (Number(valeur) / 100) * duree

    audioRef.current.currentTime = nouveauTemps

    setTempsEcoule(nouveauTemps)
    setProgression(Number(valeur))
  }

  const nomVoixChoisie = voixDisponibles.find(voix => voix.nom === voixChoisie)

  return (
    <>
      <Header />

      <main className='page-bibliotheque'>
        <div className='conteneur-bibliotheque'>
          <header className='entete-bibliotheque'>
            <span className='surtitre-bibliotheque'>
              PERSONNALISEZ VOTRE ÉCOUTE
            </span>

            <h1>Bibliothèque de voix</h1>

            <p>
              Découvrez les voix disponibles et testez celle qui vous
              accompagnera pendant vos révisions.
            </p>
          </header>

          {/* Zone de test vocal */}
          {!chargement && !erreur && (
            <section className='zone-test-voix'>
              <div className='titre-test-voix'>
                <div className='icone-test-voix'>
                  <Headphones size={21} />
                </div>

                <div>
                  <h2>Tester une voix</h2>
                  <p>Saisissez un texte pour écouter le résultat.</p>
                </div>
              </div>

              <textarea
                className='champ-texte-test'
                value={texteTest}
                onChange={event => setTexteTest(event.target.value)}
                placeholder='Saisissez le texte que vous souhaitez écouter...'
                maxLength={3000}
              />

              <div className='pied-test-voix'>
                <span className='compteur-texte'>
                  {texteTest.length}/3000 caractères
                </span>

                <span className='voix-test-active'>
                  Voix :{' '}
                  <strong>
                    {nomVoixChoisie
                      ? obtenirNom(nomVoixChoisie.nom)
                      : voixChoisie}
                  </strong>
                </span>

                <button
                  type='button'
                  className='bouton-tester'
                  onClick={testerVoix}
                  disabled={chargementAudio || !voixChoisie}
                >
                  {chargementAudio ? (
                    <LoaderCircle size={17} className='icone-chargement' />
                  ) : lecture ? (
                    <Pause size={17} />
                  ) : (
                    <Play size={17} fill='currentColor' />
                  )}

                  {chargementAudio
                    ? 'Génération...'
                    : lecture
                      ? 'Mettre en pause'
                      : 'Écouter le texte'}
                </button>
              </div>

              {erreurAudio && <p className='erreur-audio'>{erreurAudio}</p>}

              <div className='progression-test'>
                <input
                  type='range'
                  min='0'
                  max='100'
                  value={progression}
                  onChange={event => deplacerLecture(event.target.value)}
                  disabled={!audioRef.current || !duree}
                  style={{
                    '--progression': `${progression}%`,
                  }}
                  aria-label='Progression de la lecture'
                />

                <div className='temps-test'>
                  <span>{formaterTemps(tempsEcoule)}</span>
                  <span>{formaterTemps(duree)}</span>
                </div>
              </div>
            </section>
          )}

          {/* Chargement */}
          {chargement && (
            <div className='etat-bibliotheque'>
              <LoaderCircle size={35} className='icone-chargement' />
              <span>Chargement des voix...</span>
            </div>
          )}

          {/* Erreur */}
          {erreur && <p className='message-erreur'>{erreur}</p>}

          {/* Liste des voix */}
          {!chargement && !erreur && (
            <section className='section-voix'>
              <div className='entete-grille-voix'>
                <div>
                  <h2>Voix disponibles</h2>
                  <p>Sélectionnez votre voix préférée.</p>
                </div>

                <span className='nombre-voix'>
                  {voixDisponibles.length} voix
                </span>
              </div>

              <div className='grille-voix'>
                {voixDisponibles.map((voix, index) => {
                  const selectionnee = voixChoisie === voix.nom
                  const nom = obtenirNom(voix.nom)

                  return (
                    <button
                      type='button'
                      key={voix.nom}
                      className={`carte-voix ${
                        selectionnee ? 'carte-voix--active' : ''
                      }`}
                      onClick={() => choisirVoix(voix.nom)}
                      aria-pressed={selectionnee}
                    >
                      <div className='avatar-voix'>
                        <span className='initiales-voix'>
                          {obtenirInitiales(nom)}
                        </span>

                        <img
                          src={obtenirPhoto(voix.genre, index)}
                          alt=''
                          loading='lazy'
                          onError={event => {
                            event.currentTarget.style.display = 'none'
                          }}
                        />
                      </div>

                      <div className='informations-voix'>
                        <h3>{nom}</h3>

                        <p>Français · {obtenirPays(voix.langue)}</p>

                        <span>{obtenirGenre(voix.genre)}</span>
                      </div>

                      <span
                        className={`case-selection ${
                          selectionnee ? 'case-selection--active' : ''
                        }`}
                        aria-hidden='true'
                      >
                        {selectionnee && <Check size={15} />}
                      </span>
                    </button>
                  )
                })}
              </div>

              {voixDisponibles.length === 0 && (
                <p className='message-vide'>
                  Aucune voix disponible pour le moment.
                </p>
              )}

              <div className='information-selection'>
                <Volume2 size={17} />
                Votre voix sera utilisée lors de votre prochaine conversion.
              </div>
            </section>
          )}
        </div>

        <Footer />
      </main>
    </>
  )
}

export default Bibliotheque
