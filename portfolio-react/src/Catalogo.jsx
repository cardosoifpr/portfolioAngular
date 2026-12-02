import { useState, useEffect } from 'react';
import API from './api.js';

function Catalogo() {
  const [tecnologias, setTecnologias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [usandoReserva, setUsandoReserva] = useState(false);

  async function buscarTecnologias() {
    setCarregando(true);
    setErro('');
    setUsandoReserva(false);

    try {
      const resposta = await fetch(API + '/api/tecnologias');

      if (!resposta.ok) {
        throw new Error('A API respondeu com o status ' + resposta.status);
      }

      const dados = await resposta.json();
      setTecnologias(dados);

    } catch (falha) {
      try {
        const respostaReserva = await fetch(
          `${import.meta.env.BASE_URL}tecnologias.json`
        );

        if (!respostaReserva.ok) {
          throw new Error('Não foi possível carregar a cópia de reserva.');
        }

        const dadosReserva = await respostaReserva.json();

        setTecnologias(dadosReserva);
        setUsandoReserva(true);

      } catch (erroReserva) {
        setErro(
          'Não foi possível carregar as tecnologias da API nem da cópia de reserva.'
        );
      }

    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarTecnologias();
  }, []);

  return (
    <section className="catalogo">
      <div className="catalogo-cabecalho">
        <span className="catalogo-subtitulo">CONHECIMENTOS TÉCNICOS</span>
        <h2>Catálogo de tecnologias</h2>
        <p>
          Conheça as tecnologias e ferramentas utilizadas
          no desenvolvimento dos projetos.
        </p>
      </div>

      {carregando && (
        <div className="catalogo-estado">
          <span className="catalogo-spinner"></span>
          <p>Carregando tecnologias...</p>
        </div>
      )}

      {erro && (
        <div className="catalogo-mensagem erro">
          <p>{erro}</p>
          <button onClick={buscarTecnologias}>
            Tentar novamente
          </button>
        </div>
      )}

      {!carregando && usandoReserva && (
        <div className="catalogo-mensagem">
          <p>
            A API está indisponível. Exibindo a cópia de reserva
            das tecnologias, que pode não conter os dados mais recentes.
          </p>
          <button onClick={buscarTecnologias}>
            Tentar carregar dados atualizados
          </button>
        </div>
      )}

      {!carregando && !erro && tecnologias.length === 0 && (
        <div className="catalogo-vazio">
          <h3>Nenhuma tecnologia cadastrada</h3>
          <p>
            As tecnologias adicionadas serão exibidas nesta seção.
          </p>
        </div>
      )}

      {!carregando && !erro && tecnologias.length > 0 && (
        <>
          <div className="catalogo-info">
            <span>
              {tecnologias.length} tecnologia(s) cadastrada(s)
            </span>
          </div>

          <div className="catalogo-lista">
            {tecnologias.map((tecnologia) => (
              <article className="tecnologia-card" key={tecnologia.id}>
                <div className="tecnologia-icone">
                  &lt;/&gt;
                </div>

                <div className="tecnologia-conteudo">
                  <h3>{tecnologia.nome}</h3>
                  <span className="tecnologia-categoria">
                    {tecnologia.categoria}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default Catalogo;
