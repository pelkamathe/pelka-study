import { Headphones, Upload, PlayCircle, ArrowRight } from 'lucide-react'

import { useNavigate } from 'react-router-dom'

import './Hero.css'
import heroImage from './head.png'

function Hero() {
  const navigate = useNavigate()

  return (
    <section className='hero' id='accueil'>
      <div className='hero__conteneur'>
        <div className='hero__contenu'>
          <h1 className='hero__titre'>
            Révisez vos cours
            <span> en écoutant.</span>
          </h1>

          <p className='hero__description'>
            Transformez vos cours PDF, polycopiés et documents universitaires en
            podcasts audio naturels. Apprenez partout, sans rester devant votre
            écran.
          </p>

          <div className='hero__actions'>
            <button
              type='button'
              className='hero__bouton-principal'
              onClick={() => navigate('/convertir')}
            >
              <Upload size={19} />
              Convertir un PDF
            </button>

            <button type='button' className='hero__bouton-secondaire' onClick={() => navigate('./bibliotheque')}>
              <PlayCircle size={20} />
              Voir la démonstration
            </button>
          </div>
        </div>

        <div className='hero__visuel'>
          <img
            src={heroImage}
            alt='Étudiant écoutant un cours avec un casque audio'
            className='hero__image'
          />

          <div className='hero__carte-audio'>
            <div className='hero__carte-icone'>
              <Headphones size={22} />
            </div>

            <div className='hero__carte-informations'>
              <strong>Apprenez autrement</strong>
              <span>Vos cours, en version audio</span>
            </div>

            <ArrowRight size={19} className='hero__carte-fleche' />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
