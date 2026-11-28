import { Link } from 'react-router-dom';

function Cabecalho() {
    return (
        <header>
            <h1>Rafaela Portfólio</h1>
            <nav>
                <Link to="/">Ínicio</Link>
                <Link to="/gestao">Gestao</Link>
            </nav>
        </header>
    );
}

export default Cabecalho;