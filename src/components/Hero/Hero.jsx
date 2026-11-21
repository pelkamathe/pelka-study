import { Headphones, Upload, PlayCircle, ArrowRight } from 'lucide-react'

import './Hero.css'
import heroImage from '../Hero/head.png'
import { useNavigate } from 'react-router-dom'

function Hero() {
  const navigate = useNavigate()

  return (
    <section className='hero' id='accueil'>
      <div className='hero__conteneur'>
        {/* Partie gauche : texte */}
        <div className='hero__contenu'>
          <h1 className='hero__titre'>
            Révisez vos cours
            <br />
            en <span>écoutant.</span>
          </h1>

          <p className='hero__description'>
            Transformez vos cours PDF, polycopiés et documents universitaires en
            podcasts audio naturels. Apprenez partout, sans rester devant votre
            écran.
          </p>

          <div className='hero__actions'>
            <button className='hero__bouton-principal' onClick={ () => navigate('/convertir')}>
              <Upload size={19} />
              Convertir un PDF
            </button>

            <button className='hero__bouton-secondaire'>
              <PlayCircle size={20} />
              Voir la démonstration
            </button>
          </div>
        </div>

        {/* Partie droite : photo */}
        <div className='hero__visuel'>
          <img
            src={heroImage}
            alt='Étudiante travaillant avec son ordinateur'
            className='hero__image'
          />

          {/* Décor */}
          <div className='hero__carte-audio'>
            <div className='hero__carte-icone'>
              <Headphones size={22} />
            </div>

            <div>
              <strong>Apprenez autrement</strong>
              <span>Vos cours, en version audio</span>
            </div>

            <ArrowRight size={19} />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
