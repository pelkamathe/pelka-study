import { useState } from 'react'
import { AudioLines, Plus, Bell, ChevronDown, Menu, X } from 'lucide-react'
import logo from '../../assets/avatar.png'
import './Header.css'

function Header() {
  const [menuOuvert, setMenuOuvert] = useState(false)

  const liensNavigation = [
    { nom: 'Accueil', lien: '/' },
    { nom: 'Convertir', lien: '#convertir' },
    { nom: 'Bibliothèque', lien: '#bibliotheque' },
    { nom: 'À propos', lien: '#apropos' },
  ]

  return (
    <header className='entete'>
      <div className='entete__conteneur'>
        {/* Logo et identité */}
        <div className='entete__identite'>
          <div className='entete__logo'>
            <AudioLines size={27} />
            <span>Pel-Study</span>
          </div>
        </div>

        {/* Navigation principale */}
        <nav
          className={`entete__navigation ${
            menuOuvert ? 'entete__navigation--ouverte' : ''
          }`}
        >
          {liensNavigation.map((element, index) => (
            <a
              key={element.nom}
              href={element.lien}
              className={`entete__lien ${
                index === 0 ? 'entete__lien--actif' : ''
              }`}
              onClick={() => setMenuOuvert(false)}
            >
              {element.nom}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className='entete__actions'>
          <button className='entete__bouton-nouveau'>
            <Plus size={18} />
            <span>Nouveau PDF</span>
          </button>

          <div className='entete__qualite'>
            <AudioLines size={18} />
            <span>HQ Audio</span>
          </div>

          <button className='entete__notification' aria-label='Notifications'>
            <Bell size={20} />
          </button>

          <button className='entete__profil'>
            <img
              src={logo}
              alt='Profil utilisateur'
            />
            <ChevronDown size={18} />
          </button>

          {/* Menu mobile */}
          <button
            className='entete__menu-mobile'
            onClick={() => setMenuOuvert(!menuOuvert)}
            aria-label='Ouvrir le menu'
          >
            {menuOuvert ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
