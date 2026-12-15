import { useState } from "react";
import "./LoginPage.css";
import BoardsPage from "./BoardsPage.jsx";

function LoginForm({ onLogin, mensagem }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    onLogin(email, password);
  }

  return (
    <main className="login-page">
      <header className="login-brand">
        <h1>Taskflow</h1>
      </header>

      <section className="login-card tf-surface">
        <header className="login-heading">
          <h2>Bem vindo de volta</h2>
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
              Password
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

        <div
          className={`popup-login ${mensagem ? "active" : ""}`}
          role="status"
        >
          <p>{mensagem}</p>
        </div>
      </section>

      <footer className="login-footer">
        TaskFlow - Organize. Colabore. Evolua.
      </footer>
    </main>
  );
}

function LoginPage() {
  const [mensagem, setMensagem] = useState("");
  const [logado, setLogado] = useState(false);
  const [token, setToken] = useState("");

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
      setMensagem("Login com sucesso");
    } catch (error) {
      console.log(error);
      setMensagem(error.message);
    }
  }

  return (
    <>
      {logado ? (
        <BoardsPage token={token} />
      ) : (
        <LoginForm onLogin={handleLogin} mensagem={mensagem} />
      )}
    </>
  );
}

export default LoginPage;
