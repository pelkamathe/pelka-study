import { BrowserRouter, Routes, Route } from "react-router-dom";
import Accueil from "./pages/Accueil";
import Conversion from "./pages/Conversion";;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/convertir" element={<Conversion />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;