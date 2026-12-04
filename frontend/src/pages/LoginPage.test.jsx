// @vitest-environment jsdom
import { test, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";

import LoginPage from "./LoginPage.jsx";

//ID	Cenário	Status

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

//LG01	Renderização inicial do formulário
test("LG01: Deve renderizar o formulário de login", () => {
  //Arrange + Act
  render(<LoginPage />);

  //Assert

  const title = screen.getByRole("heading", {
    name: "TaskFlow",
    level: 1,
  });
  const inputEmail = screen.getByRole("textbox", {
    name: "Email",
  });
  const inputPassword = screen.getByLabelText(/password/i);
  const button = screen.getByRole("button", {
    name: "Entrar",
  });

  expect(title).toBeInTheDocument();
  expect(inputEmail).toBeInTheDocument();
  expect(inputPassword).toBeInTheDocument();
  expect(button).toBeInTheDocument();
});

// LG02	Preenchimento das credenciais
test("LG02: Deve preencher as credenciais", async () => {
  //Arrange + Act
  const usuario = userEvent.setup();
  const fetchSimulado = vi.fn().mockResolvedValue();

  vi.stubGlobal("fetch", fetchSimulado);

  render(<LoginPage />);

  const inputEmail = screen.getByRole("textbox", {
    name: "Email",
  });
  const inputPassword = screen.getByLabelText(/password/i);

  //Assert - Estado Inicial
  expect(inputEmail).toHaveValue("");
  expect(inputPassword).toHaveValue("");
  expect(fetchSimulado).not.toHaveBeenCalled();

  //Act
  await usuario.type(inputEmail, "test@gmail.com");
  await usuario.type(inputPassword, "123321");
  //
  //Assert - Estado Atualizado
  expect(inputEmail).toHaveValue("test@gmail.com");
  expect(inputPassword).toHaveValue("123321");
  expect(fetchSimulado).not.toHaveBeenCalled();
});

// LG03	Envio correto dos parâmetros HTTP
test("LG03: Deve enviar corretamente os parâmetros HTTP", async () => {
  //Arrange
  const usuario = userEvent.setup();
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: false,
    status: 404,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  render(<LoginPage />);

  const inputEmail = screen.getByRole("textbox", {
    name: "Email",
  });
  const inputPassword = screen.getByLabelText(/password/i);

  const button = screen.getByRole("button", {
    name: "Entrar",
  });

  //Assert - Estado Inicial
  expect(inputEmail).toHaveValue("");
  expect(inputPassword).toHaveValue("");

  //Act
  await usuario.type(inputEmail, "test@gmail.com");
  await usuario.type(inputPassword, "123321");

  //Assert - Estado Atualizado
  expect(inputEmail).toHaveValue("test@gmail.com");
  expect(inputPassword).toHaveValue("123321");
  expect(fetchSimulado).not.toHaveBeenCalled();

  //Act
  await usuario.click(button);

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(fetchSimulado).toHaveBeenCalledWith(
    `http://localhost:3000/api/auth/login`,
    expect.objectContaining({
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    }),
  );

  //Assert - Conteudo Requisição
  const opcoes = fetchSimulado.mock.calls[0][1];
  const body = JSON.parse(opcoes.body);

  expect(body).toEqual({
    email: "test@gmail.com",
    password: "123321",
  });
});

//Trocar o componente para não acusar erro de requisição
vi.mock("./BoardsPage.jsx", () => ({
  default: function BoardsPageSimulado({ token }) {
    return (
      <>
        <h1>Página de Boards</h1>
        <p>{token}</p>
      </>
    );
  },
}));

// LG04	Login bem-sucedido
test("LG04: Deve efetuar login com sucesso", async () => {
  //Arrange
  const usuario = userEvent.setup();
  const jsonSimulado = vi.fn().mockResolvedValue({
    response: {
      token: "token-123",
    },
  });
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  render(<LoginPage />);

  //Act
  const inputEmail = screen.getByRole("textbox", {
    name: "Email",
  });
  const inputPassword = screen.getByLabelText(/password/i);

  const button = screen.getByRole("button", {
    name: "Entrar",
  });

  //Assert
  expect(inputEmail).toHaveValue("");
  expect(inputPassword).toHaveValue("");

  //Act
  await usuario.type(inputEmail, "test@gmail.com");
  await usuario.type(inputPassword, "123");

  //Assert
  expect(inputEmail).toHaveValue("test@gmail.com");
  expect(inputPassword).toHaveValue("123");
  expect(fetchSimulado).not.toHaveBeenCalled();

  //Act
  await usuario.click(button);

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();
});

// LG05	Renderização do BoardsPage após login
test("LG05: Deve renderizar BoardsPage após o login", async () => {
  //Arrange
  const usuario = userEvent.setup();
  const jsonSimulado = vi.fn().mockResolvedValue({
    response: {
      token: "token-123",
    },
  });
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  render(<LoginPage />);

  const inputEmail = screen.getByRole("textbox", {
    name: "Email",
  });
  const inputPassword = screen.getByLabelText(/password/i);
  const button = screen.getByRole("button", {
    name: "Entrar",
  });

  //Act
  await usuario.type(inputEmail, "test@gmail.com");
  await usuario.type(inputPassword, "123321");
  await usuario.click(button);

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();

  //Arrange
  const title = await screen.findByRole("heading", {
    name: "Página de Boards",
    level: 1,
  });

  // Assert - Renderização do BoardPages
  expect(title).toBeInTheDocument();

  //Assert- Desmontagem do formulário
  expect(
    screen.queryByRole("button", {
      name: "Entrar",
    }),
  ).not.toBeInTheDocument();
});

// LG06	Recebimento do token pelo BoardsPage
test("LG06: Recebimento do token pelo BoardsPage", async () => {
  //Arrange
  const usuario = userEvent.setup();
  const jsonSimulado = vi.fn().mockResolvedValue({
    response: {
      token: "token-123",
    },
  });

  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  render(<LoginPage />);

  const inputEmail = screen.getByRole("textbox", {
    name: "Email",
  });
  const inputPassword = screen.getByLabelText(/password/i);
  const button = screen.getByRole("button", {
    name: "Entrar",
  });

  //Act
  await usuario.type(inputEmail, "test@gmail.com");
  await usuario.type(inputPassword, "123321");
  await usuario.click(button);

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();

  //Arrange
  const token = await screen.getByRole("paragraph");

  // Assert - Recebimento
  expect(token).toHaveTextContent(/^token-123$/);
});

// LG07	Erro HTTP na autenticação
test("LG07: Deve dar erro http na autenticação", async () => {
  //Arrange
  const usuario = userEvent.setup();
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: false,
    status: 404,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  render(<LoginPage />);

  //Act
  const inputEmail = screen.getByRole("textbox", {
    name: "Email",
  });
  const inputPassword = screen.getByLabelText(/password/i);
  const button = screen.getByRole("button", {
    name: "Entrar",
  });

  await usuario.type(inputEmail, "test@gmail.com");
  await usuario.type(inputPassword, "123321");
  await usuario.click(button);

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();

  //Arrange
  const mensagem = await screen.findByText("Falha ao fazer login");

  expect(mensagem).toBeInTheDocument();
});

// LG08	Falha de conexão
test("LG08: Deve dar falha na conexão", async () => {
  //Arrange
  const usuario = userEvent.setup();
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: false,
    status: 500,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  render(<LoginPage />);

  //Act
  const inputEmail = screen.getByRole("textbox", {
    name: "Email",
  });
  const inputPassword = screen.getByLabelText(/password/i);
  const button = screen.getByRole("button", {
    name: "Entrar",
  });

  await usuario.type(inputEmail, "test@gmail.com");
  await usuario.type(inputPassword, "123321");
  await usuario.click(button);

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();

  //Arrange
  const mensagem = await screen.findByText("Falha ao fazer login");

  expect(mensagem).toBeInTheDocument();
});
// LG09	Falha na interpretação do JSON
// LG10	Permanência no formulário após uma falha
