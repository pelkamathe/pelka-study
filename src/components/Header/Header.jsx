import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { AudioLines, Plus, Bell, ChevronDown, Menu, X } from 'lucide-react'

import logo from '../../assets/avatar.png'
import './Header.css'

function Header() {
  const [menuOuvert, setMenuOuvert] = useState(false)

  const location = useLocation()
  const naviguer = useNavigate()

  const liensNavigation = [
    { nom: 'Accueil', lien: '/' },
    { nom: 'Convertir', lien: '/convertir' },
    { nom: 'Bibliothèque', lien: '/bibliotheque' },
    { nom: 'À propos', lien: '/apropos' },
  ]

  const fermerMenu = () => setMenuOuvert(false)

  return (
    <header className='entete'>
      <div className='entete__conteneur'>
        <Link
          to='/'
          className='entete__logo'
          onClick={fermerMenu}
          aria-label='Pel-Study, accueil'
        >
          <AudioLines size={25} />
          <span>Pel-Study</span>
        </Link>

        <nav
          id='navigation-principale'
          className={`entete__navigation ${
            menuOuvert ? 'entete__navigation--ouverte' : ''
          }`}
        >
          {liensNavigation.map(element => {
            const actif =
              element.lien === '/'
                ? location.pathname === '/'
                : element.lien === '/apropos'
                  ? false
                  : location.pathname === element.lien

            return (
              <Link
                key={element.nom}
                to={element.lien}
                className={`entete__lien ${actif ? 'entete__lien--actif' : ''}`}
                onClick={fermerMenu}
              >
                {element.nom}
              </Link>
            )
          })}
        </nav>

        <div className='entete__actions'>
          <button
            type='button'
            className='entete__bouton-nouveau'
            onClick={() => {
              fermerMenu()
              naviguer('/convertir')
            }}
          >
            <Plus size={18} />
            <span>Nouveau PDF</span>
          </button>

          <button
            type='button'
            className='entete__notification'
            aria-label='Notifications'
          >
            <Bell size={20} />
          </button>

          <button
            type='button'
            className='entete__profil'
            aria-label='Profil utilisateur'
          >
            <img src={logo} alt='' />
            <ChevronDown size={18} />
          </button>

          <button
            type='button'
            className='entete__menu-mobile'
            onClick={() => setMenuOuvert(!menuOuvert)}
            aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOuvert}
            aria-controls='navigation-principale'
          >
            {menuOuvert ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
