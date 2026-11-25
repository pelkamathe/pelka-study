import Header from '../components/Header/Header'
import Footer from '../components/Footer/Footer'
import { BookOpen, Code2 } from 'lucide-react'
import './APropos.css'

function APropos() {
  return (
    <div className='page-apropos'>
      <Header />

      <main className='conteneur-apropos'>
        {/* Présentation de Pel Study */}
        <section className='section-presentation'>
          <div className='icone-apropos'>
            <BookOpen size={25} />
          </div>

          <h1>
            C'est quoi <span>Pel Study ?</span>
          </h1>

          <p>
            Pel Study est une plateforme numérique conçue pour accompagner les
            étudiants dans leur apprentissage et leurs révisions. Elle vise à
            rendre l'accès aux contenus pédagogiques plus simple et plus
            flexible grâce à la technologie.
          </p>

          <p>
            Grâce à la synthèse vocale, les étudiants peuvent notamment
            transformer leurs documents de cours en fichiers audio et écouter
            leurs contenus à tout moment, offrant ainsi une autre manière
            d'apprendre et de réviser.
          </p>
        </section>


      </main>

      <Footer></Footer>
    </div>
  )
}

export default APropos
