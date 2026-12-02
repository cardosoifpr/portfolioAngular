import { useState, useEffect } from 'react';
import API from './api.js';
import CardProjeto from './CardProjeto.jsx';
import Catalogo from './Catalogo.jsx';
import Contato from './Contato.jsx';

function Inicio() {
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [aviso, setAviso] = useState('');

  async function buscarProjetos() {
    try {
      // Primeiro, tenta carregar os projetos pela API
      const resposta = await fetch(`${API}/api/projetos`);

      if (!resposta.ok) {
        throw new Error('API indisponível');
      }

      const dados = await resposta.json();

      setProjetos(dados);
      setAviso('');

    } catch (erro) {
      // Se a API falhar, carrega a cópia de reserva
      try {
        const respostaJson = await fetch(
          `${import.meta.env.BASE_URL}projetos.json`
        );

        if (!respostaJson.ok) {
          throw new Error('Cópia de reserva não encontrada');
        }

        const dadosJson = await respostaJson.json();

        setProjetos(dadosJson);
        setAviso(
          'A API está indisponível. Exibindo a cópia de reserva dos projetos.'
        );

      } catch (erroJson) {
        setProjetos([]);
        setAviso('Não foi possível carregar os projetos.');
      }
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarProjetos();
  }, []);

  return (
    <>
      <h2>Projetos</h2>

      {carregando && <p>Carregando projetos...</p>}

      {aviso && <p className="erro">{aviso}</p>}

      <div className="cards">
        {projetos.map((p) => (
          <CardProjeto
            key={p.id}
            nome={p.nome}
            descricao={p.descricao}
            tecnologias={p.tecnologias}
            link_github={p.link_github}
            ano={p.ano}
          />
        ))}
      </div>

      <Catalogo />
      <Contato />
    </>
  );
}

export default Inicio;
