
import { useEffect, useState } from 'react';
import API from './api.js';
import NovoProjeto from './NovoProjeto.jsx';
import ListaProjetos from './ListaProjetos.jsx';
import './index.css';

// TRATAR ERROS DE CONEXÃO
function obterMensagemErro(falha) {
  if (falha instanceof TypeError) {
    return 'Não foi possível conectar ao servidor. As funcionalidades de gestão estão temporariamente indisponíveis. Verifique se o Codespace e a API estão ativos.';
  }

  return falha.message || 'Ocorreu um erro inesperado. Tente novamente.';
}

function Gestao() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const [token, setToken] = useState(
    localStorage.getItem('token') ?? ''
  );

  const [erro, setErro] = useState('');
  const [avisoLogin, setAvisoLogin] = useState('');

  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erroProjetos, setErroProjetos] = useState('');

  const [projetoEditando, setProjetoEditando] = useState(null);

  // ENCERRAR SESSÃO
  function encerrarSessao() {
    localStorage.removeItem('token');
    setToken('');
    setProjetos([]);
    setProjetoEditando(null);
    setAvisoLogin('Sua sessão expirou. Por favor, realize o login novamente.');
  }

  // REALIZAR LOGIN
  async function entrar(e) {
    e.preventDefault();

    setErro('');
    setAvisoLogin('');

    try {
      const resposta = await fetch(API + '/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, senha })
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || 'Não foi possível realizar o login.');
      }

      localStorage.setItem('token', dados.token);
      setToken(dados.token);
      setSenha('');

    } catch (falha) {
      setErro(obterMensagemErro(falha));
    }
  }

  // CARREGAR PROJETOS
  async function carregarProjetos() {
    if (!token) return;

    setCarregando(true);
    setErroProjetos('');

    try {
      const resposta = await fetch(API + '/api/projetos/todos', {
        headers: {
          Authorization: 'Bearer ' + token
        }
      });

      const dados = await resposta.json();

      if (resposta.status === 401) {
        encerrarSessao();
        return;
      }

      if (!resposta.ok) {
        throw new Error(dados.erro || 'Não foi possível carregar os projetos.');
      }

      setProjetos(dados);

    } catch (falha) {
      setErroProjetos(obterMensagemErro(falha));
    } finally {
      setCarregando(false);
    }
  }

  // ATUALIZAR PROJETOS AO ENTRAR
  useEffect(() => {
    if (token) {
      carregarProjetos();
    }
  }, [token]);

  // EXCLUIR PROJETO
  async function excluirProjeto(id) {
    const confirmar = window.confirm(
      'Tem certeza de que deseja excluir este projeto?'
    );

    if (!confirmar) return;

    setErroProjetos('');

    try {
      const resposta = await fetch(API + '/api/projetos/' + id, {
        method: 'DELETE',
        headers: {
          Authorization: 'Bearer ' + token
        }
      });

      if (resposta.status === 401) {
        encerrarSessao();
        return;
      }

      if (!resposta.ok) {
        const dados = await resposta.json();
        throw new Error(dados.erro || 'Não foi possível excluir o projeto.');
      }

      setProjetos(listaAtual =>
        listaAtual.filter(projeto => projeto.id !== id)
      );

      if (projetoEditando?.id === id) {
        setProjetoEditando(null);
      }

    } catch (falha) {
      setErroProjetos(obterMensagemErro(falha));
    }
  }

  // EDITAR PROJETO
  function editarProjeto(projeto) {
    setProjetoEditando(projeto);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // ATUALIZAR LISTAGEM APÓS SALVAR
  function projetoSalvo() {
    setProjetoEditando(null);
    carregarProjetos();
  }

  // CANCELAR EDIÇÃO
  function cancelarEdicao() {
    setProjetoEditando(null);
  }

  // ENCERRAR SESSÃO MANUALMENTE
  function sair() {
    localStorage.removeItem('token');
    setToken('');
    setProjetos([]);
    setProjetoEditando(null);
    setAvisoLogin('');
  }

  // TELA DE ACESSO

  if (!token) {
    return (
      <main className="pagina-gestao">

        <section className="login-container">

          <div className="login-cabecalho">
            <span className="login-etiqueta">
              ACESSO RESTRITO
            </span>

            <h2>Área administrativa</h2>

            <p>
              Acesse o painel administrativo para gerenciar
              os projetos disponíveis no portfólio.
            </p>
          </div>

          {avisoLogin && (
            <p className="aviso">{avisoLogin}</p>
          )}

          <form onSubmit={entrar} className="form-login">

            <label>
              E-mail

              <input
                name="email"
                type="email"
                placeholder="Informe seu e-mail"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </label>

            <label>
              Senha

              <input
                name="senha"
                type="password"
                placeholder="Informe sua senha"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                required
              />
            </label>

            <button type="submit">
              Acessar painel
            </button>

          </form>

          {erro && (
            <p className="erro">{erro}</p>
          )}

          <p className="login-rodape">
            Ambiente administrativo do portfólio.
          </p>

        </section>

      </main>
    );
  }

  // PAINEL DE GERENCIAMENTO

  return (
    <main className="pagina-gestao">

      <section className="painel-gestao">

        {/* CABEÇALHO */}

        <div className="painel-cabecalho">

          <div>
            <span className="painel-etiqueta">
              PAINEL ADMINISTRATIVO
            </span>

            <h2>Gerenciamento de projetos</h2>

            <p>
              Gerencie os projetos cadastrados e mantenha
              as informações do portfólio atualizadas.
            </p>
          </div>

          <button
            type="button"
            className="botao-sair"
            onClick={sair}
          >
            Encerrar sessão
          </button>

        </div>

        {/* INDICADORES */}

        <section className="painel-resumo">

          <div className="resumo-card">
            <div>
              <span className="resumo-titulo">
                Total de projetos
              </span>

              <strong>{projetos.length}</strong>
            </div>
          </div>

          <div className="resumo-card">
            <div>
              <span className="resumo-titulo">
                Status da sessão
              </span>

              <strong className="status-ativo">
                Autenticada
              </strong>
            </div>
          </div>

        </section>

        {/* CADASTRO E EDIÇÃO */}

        <section className="gestao-secao">

          <div className="secao-cabecalho">

            <div>
              <span className="secao-etiqueta">
                GERENCIAMENTO
              </span>

              <h3>
                {projetoEditando
                  ? 'Editar projeto'
                  : 'Cadastrar novo projeto'}
              </h3>

              <p>
                {projetoEditando
                  ? 'Altere os dados necessários e salve as atualizações.'
                  : 'Insira as informações do projeto para adicioná-lo ao portfólio.'}
              </p>
            </div>

          </div>

          <NovoProjeto
            token={token}
            projetoEditando={projetoEditando}
            aoSalvar={projetoSalvo}
            aoCancelar={cancelarEdicao}
            aoExpirarSessao={encerrarSessao}
          />

        </section>

        {/* LISTAGEM */}

        <section className="gestao-secao">

          <div className="secao-cabecalho">

            <div>
              <span className="secao-etiqueta">
                PORTFÓLIO
              </span>

              <h3>Projetos cadastrados</h3>

              <p>
                Consulte os registros disponíveis, edite informações
                ou remova projetos quando necessário.
              </p>
            </div>

          </div>

          <ListaProjetos
            projetos={projetos}
            carregando={carregando}
            erro={erroProjetos}
            aoEditar={editarProjeto}
            aoExcluir={excluirProjeto}
          />

        </section>

        {/* RODAPÉ */}

        <div className="painel-rodape">
          <p>
            Sistema de gerenciamento do portfólio
          </p>
        </div>

      </section>

    </main>
  );
}

export default Gestao;
