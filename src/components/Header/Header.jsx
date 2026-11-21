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
    { nom: 'À propos', lien: '/#apropos' },
  ]

  return (
    <header className='entete'>
      <div className='entete__conteneur'>
        <div className='entete__identite'>
          <div className='entete__logo'>
            <AudioLines size={27} />
            <span>Pel-Study</span>
          </div>
        </div>

        <nav
          className={`entete__navigation ${
            menuOuvert ? 'entete__navigation--ouverte' : ''
          }`}
        >
          {liensNavigation.map(element => (
            <Link
              key={element.nom}
              to={element.lien}
              className={`entete__lien ${
                location.pathname === element.lien ? 'entete__lien--actif' : ''
              }`}
              onClick={() => setMenuOuvert(false)}
            >
              {element.nom}
            </Link>
          ))}
        </nav>

        <div className='entete__actions'>
          <button
            className='entete__bouton-nouveau'
            onClick={() => naviguer('/convertir')}
          >
            <Plus size={18} />
            <span>Nouveau PDF</span>
          </button>

          <button className='entete__notification' aria-label='Notifications'>
            <Bell size={20} />
          </button>

          <button className='entete__profil'>
            <img src={logo} alt='Profil utilisateur' />
            <ChevronDown size={18} />
          </button>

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
