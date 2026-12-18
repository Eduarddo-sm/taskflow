import { useState } from "react";
import "./LoginPage.css";
import BoardsPage from "./BoardsPage.jsx";

function LoginForm({ onLogin, mensagem, onCadastro }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    onLogin(email, password);
  }

  return (
    <main className="login-page">
      <header className="login-brand">
        <h1>TaskFlow</h1>
      </header>

      <section className="login-card tf-surface">
        <header className="login-heading">
          <h2>Bem-vindo de volta</h2>
          <p>Acesse sua conta para continuar.</p>
        </header>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="email" className="tf-label">
              Email
            </label>
            <input
              type="email"
              className="tf-input"
              id="email"
              placeholder="Digite seu email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
            />
          </div>

          <div className="login-field">
            <label htmlFor="password" className="tf-label">
              Senha
            </label>

            <input
              type="password"
              className="tf-input"
              id="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </div>

          <button className="tf-button tf-button--primary" type="submit">
            Entrar
          </button>
        </form>
        <div>
          Primeira vez?{" "}
          <button type="button" className="auth-link" onClick={onCadastro}>
            Cadastre-se então!
          </button>
        </div>
        <div
          className={`popup-login ${mensagem.texto ? `active ${mensagem.tipo}` : ""}`}
          role="status"
        >
          <p>{mensagem.texto}</p>
        </div>
      </section>

      <footer className="login-footer">
        TaskFlow - Organize. Colabore. Evolua.
      </footer>
    </main>
  );
}

function CadastroForm({ onCadastro, onCancelar, mensagem, carregando }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [erroValidacao, setErroValidacao] = useState("");
  const senhasDiferentes = confirmPassword !== "" && password !== confirmPassword;

  function handleSubmit(event) {
    event.preventDefault();
    setErroValidacao("");

    if (name.trim() === "") {
      setErroValidacao("Nome inválido");
      return;
    }

    if (email.trim() === "") {
      setErroValidacao("Email inválido");
      return;
    }

    if (password.trim() === "") {
      setErroValidacao("Senha inválida");
      return;
    }

    if(password !== confirmPassword){
      setErroValidacao("Senhas são diferentes");
    }

    onCadastro(name, email, password);
  }

  return (
    <div className="login-page">
      <header className="login-brand">
        <h1>Taskflow</h1>
      </header>

      <section className="login-card tf-surface">
        <header className="login-heading">
          <h2>Bem vindo ao Taskflow</h2>
          <p>Cadastre-se e faça parte do flow</p>
        </header>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="name" className="tf-label">
              Nome
            </label>

            <input
              type="text"
              id="name"
              className="tf-input"
              placeholder="Digite seu nome"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="login-field">
            <label htmlFor="email" className="tf-label">
              E-mail
            </label>

            <input
              type="email"
              id="email"
              className="tf-input"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="login-field">
            <label htmlFor="password" className="tf-label">
              Senha
            </label>

            <input
              type="password"
              id="password"
              className="tf-input"
              placeholder="Crie uma senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <div className="login-field">
            <label htmlFor="confirmPassword" className="tf-label">
              Confirmar senha
            </label>

            <input
              type="password"
              id="confirmPassword"
              className={`tf-input`}
              aria-invalid={senhasDiferentes}
              placeholder="Confirme sua senha"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />

            {senhasDiferentes && (
              <p className="tf-field-error">As senhas não coincidem.</p>
            )}
          </div>

          <button
            className="tf-button tf-button--primary"
            disabled={password !== confirmPassword || carregando}
            type="submit"
          >
            {carregando ? "Cadastrando..." : "Cadastrar"}
          </button>
          <button
            type="button"
            className="tf-button tf-button--secondary"
            disabled={carregando}
            onClick={onCancelar}
          >
            Cancelar
          </button>
        </form>

        <div
          className={`popup-login ${erroValidacao ?
             "active failed" : mensagem.texto ? 
             `active ${mensagem.tipo}` : ""}`}
          role="status"
        >
          <p>{erroValidacao || mensagem.texto}</p>
        </div>
      </section>
    </div>
  );
}

function LoginPage() {
  const [mensagem, setMensagem] = useState({tipo: "", texto: ""});
  const [logado, setLogado] = useState(false);
  const [telaCadastro, setTelaCadastro] = useState(false);
  const [token, setToken] = useState("");
  const [carregando, setCarregando] = useState(false);

  function abrirCadastro() {
    setMensagem({
      tipo: "",
      texto: "",
    });
    setTelaCadastro(true);
  }

  function fecharCadastro() {
    setMensagem({
      tipo: "",
      texto: "",
    });
    setTelaCadastro(false);
  }

  async function handleLogin(email, password) {
    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      if (!response.ok) {
        throw new Error("Falha ao fazer login");
      }

      const dados = await response.json();
      setToken(dados.response.token);
      setLogado(true);
      setMensagem({
        tipo: "success",
        texto: "Login com sucesso",
      });
    } catch (error) {
      setMensagem({
        tipo: "failed",
        texto: error.message,
      });
    }
  }

  async function handleCadastro(userName, email, password) {
    setCarregando(true);
    setMensagem({tipo: "", texto: ""});

    try {
      const response = await fetch(`http://localhost:3000/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userName,
          email,
          password,
        }),
      });

      if (!response.ok) {
        const dados = await response.json();

        throw new Error(dados.error || "Não foi possível fazer o cadastro.");
      }

      setMensagem({
        tipo: "success",
        texto: "Conta criada com sucesso!",
      });
      setTelaCadastro(false);
    } catch (error) {
      setMensagem({
        tipo: "failed",
        texto: error.message,
      });
    } finally {
      setCarregando(false);
    }
  }

  return (
    <>
      {logado ? (
        <BoardsPage token={token} />
      ) : telaCadastro ? (
        <CadastroForm
          onCadastro={handleCadastro}
          onCancelar={fecharCadastro}
          mensagem={mensagem}
          carregando={carregando}
        />
      ) : (
        <LoginForm
          onLogin={handleLogin}
          mensagem={mensagem}
          onCadastro={abrirCadastro}
        />
      )}
    </>
  );
}

export default LoginPage;
