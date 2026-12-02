import { useEffect, useState } from 'react';
import API from './api.js';

// TRATAR ERROS DE CONEXÃO
function obterMensagemErro(falha) {
  if (falha instanceof TypeError) {
    return 'Não foi possível conectar ao servidor. O cadastro e a edição estão temporariamente indisponíveis. Verifique se o Codespace e a API estão ativos.';
  }

  return falha.message || 'Ocorreu um erro inesperado. Tente novamente.';
}

function NovoProjeto({
  token,
  projetoEditando,
  aoSalvar,
  aoCancelar,
  aoExpirarSessao
}) {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [tecnologias, setTecnologias] = useState('');
  const [ano, setAno] = useState(new Date().getFullYear());
  const [linkGithub, setLinkGithub] = useState('');

  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  // Preenche o formulário quando um projeto é selecionado.
  useEffect(() => {
    if (projetoEditando) {
      setNome(projetoEditando.nome || '');
      setDescricao(projetoEditando.descricao || '');
      setTecnologias(projetoEditando.tecnologias || '');
      setAno(projetoEditando.ano || new Date().getFullYear());
      setLinkGithub(projetoEditando.link_github || '');
      setAviso('');
      setErro('');
    } else {
      limparFormulario();
      setAviso('');
      setErro('');
    }
  }, [projetoEditando]);

  // Limpa os campos.
  function limparFormulario() {
    setNome('');
    setDescricao('');
    setTecnologias('');
    setAno(new Date().getFullYear());
    setLinkGithub('');
  }

  // Cadastra ou edita um projeto.
  async function salvar(e) {
    e.preventDefault();

    setAviso('');
    setErro('');

    const anoNumerico = Number(ano);

    if (!Number.isInteger(anoNumerico) || anoNumerico < 2000 || anoNumerico > 2100) {
      setErro('Informe um ano válido entre 2000 e 2100.');
      return;
    }

    setSalvando(true);

    const editando = Boolean(projetoEditando);

    const endereco = editando
      ? API + '/api/projetos/' + projetoEditando.id
      : API + '/api/projetos';

    try {
      const resposta = await fetch(endereco, {
        method: editando ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({
          nome,
          descricao,
          tecnologias,
          ano: anoNumerico,
          link_github: linkGithub
        })
      });

      // Verifica se o token expirou ou é inválido.
      if (resposta.status === 401) {
        aoExpirarSessao();
        return;
      }

      // Trata respostas que não contenham JSON.
      let dados = {};

      try {
        dados = await resposta.json();
      } catch {
        // A resposta não contém JSON.
      }

      if (!resposta.ok) {
        throw new Error(
          dados.erro || 'Não foi possível salvar o projeto.'
        );
      }

      setAviso(
        editando
          ? 'Projeto atualizado com sucesso!'
          : 'Projeto ' + dados.id + ' cadastrado com sucesso!'
      );

      limparFormulario();

      aoSalvar();

    } catch (falha) {
      setErro('Não deu para salvar: ' + obterMensagemErro(falha));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={salvar}>
      <h3>
        {projetoEditando ? 'Editar projeto' : 'Novo projeto'}
      </h3>

      <label>
        Nome
        <input
          name="nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
        />
      </label>

      <label>
        Descrição
        <textarea
          name="descricao"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />
      </label>

      <label>
        Tecnologias
        <input
          name="tecnologias"
          value={tecnologias}
          onChange={(e) => setTecnologias(e.target.value)}
        />
      </label>

      <label>
        Ano
        <input
          name="ano"
          type="number"
          min="2000"
          max="2100"
          value={ano}
          onChange={(e) => setAno(e.target.value)}
          required
        />
      </label>

      <label>
        Link do GitHub
        <input
          name="link_github"
          type="url"
          value={linkGithub}
          onChange={(e) => setLinkGithub(e.target.value)}
          placeholder="https://github.com/cardosoifpr/projeto"
        />
      </label>

      <div className="acoes-formulario">

        <button type="submit" disabled={salvando}>
          {salvando
            ? 'Salvando...'
            : projetoEditando
              ? 'Atualizar projeto'
              : 'Cadastrar projeto'}
        </button>

        {projetoEditando && (
          <button
            type="button"
            onClick={aoCancelar}
            disabled={salvando}
          >
            Cancelar edição
          </button>
        )}

      </div>

      {aviso && <p className="aviso">{aviso}</p>}
      {erro && <p className="erro">{erro}</p>}
    </form>
  );
}

export default NovoProjeto;
