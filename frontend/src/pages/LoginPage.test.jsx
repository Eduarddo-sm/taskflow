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
vi.mock("./BoardsPage.jsx", ()=> ({
    default: function BoardsPageSimulado(){
        return <h1>Página de Boards</h1>
    }
}))

// LG04	Login bem-sucedido
test("LG04: Deve efetuar login com sucesso", async () => {
  //Arrange
  const usuario = userEvent.setup();
  const jsonSimulado = vi.fn().mockResolvedValue({
    response: {
        token: "token-123"
    }
  });
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jsonSimulado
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
  await usuario.type(inputEmail, "eduardosilvamesquita@gmail.com");
  await usuario.type(inputPassword, "12332120");

  //Assert
  expect(inputEmail).toHaveValue("eduardosilvamesquita@gmail.com");
  expect(inputPassword).toHaveValue("12332120");
  expect(fetchSimulado).not.toHaveBeenCalled();

  //Act
  await usuario.click(button);

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
});

// LG05	Renderização do BoardsPage após login
// LG06	Recebimento do token pelo BoardsPage
// LG07	Erro HTTP na autenticação
// LG08	Falha de conexão
// LG09	Falha na interpretação do JSON
// LG10	Permanência no formulário após uma falha
