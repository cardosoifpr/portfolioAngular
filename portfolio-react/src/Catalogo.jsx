import { useState, useEffect } from 'react';
import API from './api.js';

function Catalogo() {
  const [tecnologias, setTecnologias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  async function buscarTecnologias() {
    setCarregando(true);
    setErro('');

    try {
      const resposta = await fetch(API + '/api/tecnologias');

      if (!resposta.ok) {
        throw new Error('A API respondeu ' + resposta.status);
      }

      const dados = await resposta.json();
      setTecnologias(dados);

    } catch (falha) {
      setErro('Erro ao carregar tecnologias: ' + falha.message);

    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarTecnologias();
  }, []);

  return (
    <section className="catalogo">
      <h2>Catálogo de tecnologias</h2>

      {carregando && (
        <p>Carregando tecnologias...</p>
      )}

      {erro && (
        <p className="erro">{erro}</p>
      )}

      {!carregando && !erro && tecnologias.length === 0 && (
        <p>Nenhuma tecnologia cadastrada.</p>
      )}

      {!carregando && !erro && tecnologias.length > 0 && (
        <ul>
          {tecnologias.map((t) => (
            <li key={t.id}>
              {t.nome} - {t.categoria}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default Catalogo;
