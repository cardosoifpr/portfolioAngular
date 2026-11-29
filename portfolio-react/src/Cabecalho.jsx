import { Link } from 'react-router-dom';

function Cabecalho() {
  return (
    <header>
      <h1>Rafaela Portfólio</h1>

      <nav>
        <Link to="/">Início</Link>
        <Link to="/catalogo">Catálogo</Link>
        <Link to="/gestao">Gestão</Link>
      </nav>
    </header>
  );
}

export default Cabecalho;
