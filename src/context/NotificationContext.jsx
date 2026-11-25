
import { createContext, useContext, useEffect, useState } from 'react'

const NotificationContext = createContext(null)

const CLE_NOTIFICATIONS = 'pel-study-notifications'

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      const donnees = localStorage.getItem(CLE_NOTIFICATIONS)
      return donnees ? JSON.parse(donnees) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(
      CLE_NOTIFICATIONS,
      JSON.stringify(notifications)
    )
  }, [notifications])

  const ajouterNotification = ({ titre, message, type = 'info' }) => {
    const nouvelleNotification = {
      id: `${Date.now()}-${Math.random()}`,
      titre,
      message,
      type,
      date: new Date().toISOString(),
      lue: false,
    }

    setNotifications(precedentes => [
      nouvelleNotification,
      ...precedentes,
    ])
  }

  const marquerCommeLue = id => {
    setNotifications(precedentes =>
      precedentes.map(notification =>
        notification.id === id
          ? { ...notification, lue: true }
          : notification
      )
    )
  }

  const toutMarquerCommeLu = () => {
    setNotifications(precedentes =>
      precedentes.map(notification => ({
        ...notification,
        lue: true,
      }))
    )
  }

  const supprimerNotification = id => {
    setNotifications(precedentes =>
      precedentes.filter(notification => notification.id !== id)
    )
  }

  const nombreNonLues = notifications.filter(
    notification => !notification.lue
  ).length

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        ajouterNotification,
        marquerCommeLue,
        toutMarquerCommeLu,
        supprimerNotification,
        nombreNonLues,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const contexte = useContext(NotificationContext)

  if (!contexte) {
    throw new Error(
      'useNotifications doit être utilisé'
    )
  }

  return contexte
}
