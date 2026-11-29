
function ListaProjetos({ projetos, carregando, erro, aoEditar, aoExcluir }) {
  if (carregando) {
    return <p>Carregando projetos...</p>;
  }

  if (erro) {
    return <p className="erro">{erro}</p>;
  }

  if (projetos.length === 0) {
    return <p>Nenhum projeto cadastrado.</p>;
  }

  return (
    <section className="listagem">
      <h3>Projetos cadastrados</h3>

      {projetos.map((projeto) => (
        <article className="item-projeto" key={projeto.id}>
          <h4>{projeto.nome}</h4>

          <p>{projeto.descricao}</p>

          <p>
            <strong>Tecnologias:</strong> {projeto.tecnologias}
          </p>

          <p>
            <strong>Ano:</strong> {projeto.ano}
          </p>

          {projeto.link_github && (
            <p>
              <a
                href={projeto.link_github}
                target="_blank"
                rel="noreferrer"
              >
                Ver GitHub
              </a>
            </p>
          )}

          <button
            type="button"
            onClick={() => aoEditar(projeto)}
          >
            Editar
          </button>

          <button
            type="button"
            onClick={() => aoExcluir(projeto.id)}
          >
            Excluir
          </button>
        </article>
      ))}
    </section>
  );
}

export default ListaProjetos;
