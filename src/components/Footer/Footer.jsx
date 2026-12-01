
import { Link } from 'react-router-dom'
import { AudioLines, ArrowUpRight } from 'lucide-react'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__conteneur">

        <div className="footer__principal">

          {/* Identité de Pel Study */}
          <div className="footer__identite">
            <Link to="/" className="footer__logo">
              <AudioLines size={30} strokeWidth={2.4} />
              <span>Pel Study</span>
            </Link>

            <h2>Vos cours, autrement.</h2>

            <p>
              Transformez vos documents universitaires en contenus
              audio et découvrez une nouvelle façon d'apprendre
              et de réviser.
            </p>
          </div>

          {/* Navigation */}
          <div className="footer__navigation">
            <h3>Navigation</h3>

            <Link to="/">Accueil</Link>
            <Link to="/bibliothèque">Bibliothèque</Link>
            <Link to="/a-propos">À propos</Link>
          </div>

          {/* Présentation du projet */}
          <div className="footer__objectif">
            <h3>Notre objectif</h3>

            <p>
              Rendre l'apprentissage plus accessible grâce à
              la technologie et à la synthèse vocale.
            </p>

            <Link to="/convertir" className="footer__lien-conversion">
              Convertir un cours
              <ArrowUpRight size={16} />
            </Link>
          </div>

        </div>

        {/* Bas du Footer */}
        <div className="footer__bas">
          <p>
            © {new Date().getFullYear()} Pel Study. Tous droits réservés.
          </p>

         <span>
              <Link to='https://facebook.com/pelkamathe1' target='_blank'>
                <strong>Pelka Mathe</strong>
              </Link>
            </span>
        </div>

      </div>
    </footer>
  )
}

export default Footer
