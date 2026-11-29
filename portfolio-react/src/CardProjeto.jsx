function CardProjeto({ nome, descricao, tecnologias, link_github, ano }) {
  return (
    <article className="card">
      <h3>{nome}</h3>

      <p className="meta">
        <strong>Tecnologias:</strong> {tecnologias}
      </p>

      <p className="meta">
        <strong>Ano:</strong> {ano}
      </p>

      <p>{descricao}</p>

      {link_github && (
        <a href={link_github} target="_blank" rel="noreferrer">
          Ver no GitHub
        </a>
      )}
    </article>
  );
}

export default CardProjeto;