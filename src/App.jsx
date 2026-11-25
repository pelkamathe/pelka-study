import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Accueil from './pages/Accueil'
import Conversion from './pages/Conversion'
import Bibliotheque from './pages/Bibliotheque'
import APropos from './pages/APropos'
import { NotificationProvider } from './context/NotificationContext'

function App() {
  return (
    <NotificationProvider>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Accueil />} />
          <Route path='/convertir' element={<Conversion />} />
          <Route path='/bibliotheque' element={<Bibliotheque />} />
          <Route path='/apropos' element={<APropos />} />
        </Routes>
      </BrowserRouter>
    </NotificationProvider>
  )
}

export default App
