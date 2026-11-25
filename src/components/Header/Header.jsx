import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import {
  AudioLines,
  Plus,
  Bell,
  ChevronDown,
  Menu,
  X,
  CheckCheck,
  CheckCircle2,
  AlertCircle,
  Info,
  Trash2,
} from 'lucide-react'

import { useNotifications } from '../../context/NotificationContext'

import logo from '../../assets/avatar.png'
import './Header.css'

function Header() {
  const [menuOuvert, setMenuOuvert] = useState(false)
  const [notificationsOuvertes, setNotificationsOuvertes] = useState(false)

  const location = useLocation()
  const naviguer = useNavigate()

  const {
    notifications,
    nombreNonLues,
    marquerCommeLue,
    toutMarquerCommeLu,
    supprimerNotification,
  } = useNotifications()

  const liensNavigation = [
    { nom: 'Accueil', lien: '/' },
    { nom: 'Convertir', lien: '/convertir' },
    { nom: 'Bibliothèque', lien: '/bibliotheque' },
    { nom: 'À propos', lien: '/apropos' },
  ]

  const fermerMenu = () => setMenuOuvert(false)

  const formaterDate = date => {
    const maintenant = new Date()
    const dateNotification = new Date(date)

    const difference = maintenant - dateNotification

    if (difference < 60000) return "À l'instant"
    if (difference < 3600000) {
      return `Il y a ${Math.floor(difference / 60000)} min`
    }
    if (difference < 86400000) {
      return `Il y a ${Math.floor(difference / 3600000)} h`
    }

    return dateNotification.toLocaleDateString('fr-FR')
  }

  const iconeNotification = type => {
    if (type === 'success') return <CheckCircle2 size={19} />
    if (type === 'error') return <AlertCircle size={19} />
    return <Info size={19} />
  }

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

          <div className='entete__notification-wrapper'>
            <button
              type='button'
              className='entete__notification'
              aria-label={`Notifications, ${nombreNonLues} non lues`}
              aria-expanded={notificationsOuvertes}
              onClick={() => setNotificationsOuvertes(!notificationsOuvertes)}
            >
              <Bell size={20} />

              {nombreNonLues > 0 && (
                <span className='entete__notification-badge'>
                  {nombreNonLues > 9 ? '9+' : nombreNonLues}
                </span>
              )}
            </button>

            {notificationsOuvertes && (
              <div className='notifications'>
                <div className='notifications__entete'>
                  <div>
                    <h3>Notifications</h3>
                    <span>{nombreNonLues} non lue(s)</span>
                  </div>

                  {nombreNonLues > 0 && (
                    <button
                      type='button'
                      onClick={toutMarquerCommeLu}
                      title='Tout marquer comme lu'
                    >
                      <CheckCheck size={18} />
                    </button>
                  )}
                </div>

                <div className='notifications__liste'>
                  {notifications.length === 0 ? (
                    <div className='notifications__vide'>
                      <Bell size={30} />
                      <strong>Aucune notification</strong>
                      <p>Vos activités sur Pel-Study apparaîtront ici.</p>
                    </div>
                  ) : (
                    notifications.map(notification => (
                      <div
                        key={notification.id}
                        className={`notifications__element ${
                          !notification.lue
                            ? 'notifications__element--non-lue'
                            : ''
                        }`}
                      >
                        <div
                          className={`notifications__icone notifications__icone--${notification.type}`}
                        >
                          {iconeNotification(notification.type)}
                        </div>

                        <div className='notifications__contenu'>
                          <strong>{notification.titre}</strong>
                          <p>{notification.message}</p>
                          <span>{formaterDate(notification.date)}</span>
                        </div>

                        <div className='notifications__actions'>
                          {!notification.lue && (
                            <button
                              type='button'
                              title='Marquer comme lu'
                              onClick={() => marquerCommeLue(notification.id)}
                            >
                              <CheckCircle2 size={17} />
                            </button>
                          )}

                          <button
                            type='button'
                            title='Supprimer'
                            onClick={() =>
                              supprimerNotification(notification.id)
                            }
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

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
