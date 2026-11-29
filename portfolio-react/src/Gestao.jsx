
import { useEffect, useState } from 'react';
import API from './api.js';
import NovoProjeto from './NovoProjeto.jsx';
import ListaProjetos from './ListaProjetos.jsx';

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

  // Trata token inválido ou expirado.
  function encerrarSessao() {
    localStorage.removeItem('token');
    setToken('');
    setProjetos([]);
    setProjetoEditando(null);
    setAvisoLogin('Sua sessão expirou. Entre novamente.');
  }

  // Realiza o login.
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
        throw new Error(dados.erro || 'Falha no login.');
      }

      localStorage.setItem('token', dados.token);
      setToken(dados.token);
      setSenha('');

    } catch (falha) {
      setErro('Não deu para entrar: ' + falha.message);
    }
  }

  // Busca os projetos da API.
  async function carregarProjetos() {
    if (!token) return;

    setCarregando(true);
    setErroProjetos('');

    try {
      const resposta = await fetch(API + '/api/projetos/todos', {
        headers: {
          'Authorization': 'Bearer ' + token
        }
      });

      const dados = await resposta.json();

      if (resposta.status === 401) {
        encerrarSessao();
        return;
      }

      if (!resposta.ok) {
        throw new Error(dados.erro || 'Erro ao buscar projetos.');
      }

      setProjetos(dados);

    } catch (falha) {
      setErroProjetos(falha.message);
    } finally {
      setCarregando(false);
    }
  }

  // Carrega os projetos quando o usuário entra.
  useEffect(() => {
    if (token) {
      carregarProjetos();
    }
  }, [token]);

  // Exclui um projeto.
  async function excluirProjeto(id) {
    const confirmar = window.confirm(
      'Deseja realmente excluir este projeto?'
    );

    if (!confirmar) return;

    setErroProjetos('');

    try {
      const resposta = await fetch(
        API + '/api/projetos/' + id,
        {
          method: 'DELETE',
          headers: {
            'Authorization': 'Bearer ' + token
          }
        }
      );

      if (resposta.status === 401) {
        encerrarSessao();
        return;
      }

      if (!resposta.ok) {
        let dados = {};

        try {
          dados = await resposta.json();
        } catch {
          // Resposta sem JSON.
        }

        throw new Error(dados.erro || 'Não foi possível excluir.');
      }

      setProjetos((listaAtual) =>
        listaAtual.filter((projeto) => projeto.id !== id)
      );

      if (projetoEditando?.id === id) {
        setProjetoEditando(null);
      }

    } catch (falha) {
      setErroProjetos(falha.message);
    }
  }

  // Seleciona um projeto para edição.
  function editarProjeto(projeto) {
    setProjetoEditando(projeto);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // Atualiza a lista depois de cadastrar ou editar.
  function projetoSalvo() {
    setProjetoEditando(null);
    carregarProjetos();
  }

  // Cancela a edição.
  function cancelarEdicao() {
    setProjetoEditando(null);
  }

  // Sai da área administrativa.
  function sair() {
    localStorage.removeItem('token');
    setToken('');
    setProjetos([]);
    setProjetoEditando(null);
    setAvisoLogin('');
  }

  // Tela de login.
  if (!token) {
    return (
      <section className="gestao">
        <h2>Gestão</h2>

        {avisoLogin && (
          <p className="aviso">{avisoLogin}</p>
        )}

        <form onSubmit={entrar}>
          <label>
            E-mail
            <input
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Senha
            <input
              name="senha"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </label>

          <button type="submit">Entrar</button>
        </form>

        {erro && <p className="erro">{erro}</p>}
      </section>
    );
  }

  // Área administrativa.
  return (
    <section className="gestao">
      <h2>Gestão de projetos</h2>

      <p>Você está autenticado.</p>

      <NovoProjeto
        token={token}
        projetoEditando={projetoEditando}
        aoSalvar={projetoSalvo}
        aoCancelar={cancelarEdicao}
        aoExpirarSessao={encerrarSessao}
      />

      <ListaProjetos
        projetos={projetos}
        carregando={carregando}
        erro={erroProjetos}
        aoEditar={editarProjeto}
        aoExcluir={excluirProjeto}
      />

      <button type="button" onClick={sair}>
        Sair
      </button>
    </section>
  );
}

export default Gestao;
