import { BrowserRouter, Route, Routes } from 'react-router-dom';

import Cabecalho from './Cabecalho.jsx';
import Gestao from './Gestao.jsx';
import Inicio from './Inicio.jsx';
import Catalogo from './Catalogo.jsx';
import NaoEncontrada from './NaoEncontrada.jsx';
import Rodape from './Rodape.jsx';

function App() {
  return (
    <BrowserRouter>
      <>
        <Cabecalho />

        <main>
          <Routes>
            <Route path="/" element={<Inicio />} />

            <Route path="/catalogo" element={<Catalogo />} />

            <Route path="/gestao" element={<Gestao />} />

            <Route path="*" element={<NaoEncontrada />} />
          </Routes>
        </main>

        <Rodape />
      </>
    </BrowserRouter>
  );
}

export default App;
