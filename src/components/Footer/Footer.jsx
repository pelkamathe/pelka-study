
import { Link } from 'react-router-dom'
import { BookOpen } from 'lucide-react'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="conteneur-footer">

        <div className="contenu-footer">
          <div className="presentation-footer">
            <Link to="/" className="logo-footer">
              <span className="icone-logo-footer">
                <BookOpen size={21} />
              </span>
              <span>Pel Study</span>
            </Link>

            <p>
              Une nouvelle manière d'apprendre et de faciliter
              les révisions grâce à la technologie.
            </p>
          </div>

          <div className="navigation-footer">
            <h3>Navigation</h3>

            <Link to="/">Accueil</Link>
            <Link to="/bibliotheque">Bibliothèque</Link>
            <Link to="/a-propos">À propos</Link>
          </div>
        </div>

        <div className="bas-footer">
          <p>
            © {new Date().getFullYear()} Pel Study. Tous droits réservés.
          </p>

          <span>Développé par <Link className='pelka-grif' to={'https://facebook.com/pelkamathe1'}>PelMa Society</Link> </span>
        </div>

      </div>
    </footer>
  )
}

export default Footer
