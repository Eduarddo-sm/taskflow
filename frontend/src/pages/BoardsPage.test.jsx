// @vitest-environment jsdom
import { test, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, within, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";

import BoardsPage from "./BoardsPage.jsx";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function simularBuscaBoardsSucesso() {
  const jsonSimulado = vi.fn().mockResolvedValue([
    {
      board: {
        boardId: "board-123",
        boardName: "Board Test",
        ownerId: "user-123",
      },
      boardId: "board-123",
      boardMemberId: "boardMemeberId-123",
      permission: "OWNER",
      userId: "user-123",
    },
    {
      board: {
        boardId: "board-1234",
        boardName: "Projeto TaskFlow",
        ownerId: "user-123",
      },
      boardId: "board-1234",
      boardMemberId: "boardMemeberId-123",
      permission: "OWNER",
      userId: "user-123",
    },
    {
      board: {
        boardId: "board-12345",
        boardName: "Projeto WAM",
        ownerId: "user-123",
      },
      boardId: "board-12345",
      boardMemberId: "boardMemeberId-123",
      permission: "OWNER",
      userId: "user-123",
    },
  ]);

  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  return { fetchSimulado, jsonSimulado };
}

// BS01	Renderização inicial
test("BS01: Teste de renderização", async () => {
  //Arrange
  const token = "token-123";
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: vi.fn().mockResolvedValue([]),
  });

  vi.stubGlobal("fetch", fetchSimulado);

  render(<BoardsPage token={token} />);

  //Act
  const title = screen.getByRole("heading", {
    name: "Bem vindo",
    level: 1,
  });

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(title).toBeInTheDocument();
});

// BS02	Requisição automática pelo useEffect
test("BS02: Requisição automatica pelo useEffect", async () => {
  //Arrange
  const { fetchSimulado, jsonSimulado } = simularBuscaBoardsSucesso();

  //Act
  render(<BoardsPage token="token-123" />);

  await screen.findByText("Board Test");

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();
});

// BS03	Parâmetros da requisição HTTP
test("BS03: Parâmetros da requisição HTTP", async () => {
  //Arrange
  const { fetchSimulado } = simularBuscaBoardsSucesso();
  const token = "token-123";

  render(<BoardsPage token={token} />);

  //Act
  await screen.findByText("Board Test");

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(fetchSimulado).toHaveBeenCalledWith(
    "http://localhost:3000/api/boards/",
    expect.objectContaining({
      method: "GET",
      headers: expect.objectContaining({
        Authorization: `Bearer ${token}`,
      }),
    }),
  );
});

// BS04	Renderização da lista de boards
test("BS04: Renderização da lista de boards", async () => {
  const { fetchSimulado } = simularBuscaBoardsSucesso();

  render(<BoardsPage token="token-123" />);

  const boardNames = ["Board Test", "Projeto TaskFlow", "Projeto WAM"];

  //Act + Assert

  expect(fetchSimulado).toHaveBeenCalledOnce();

  for (const boardName of boardNames) {
    const nome = await screen.findByText(boardName);
    const card = nome.closest("div");

    expect(nome).toBeInTheDocument();
    expect(
      within(card).getByRole("button", { name: "Selecionar" }),
    ).toBeInTheDocument();
  }

  expect(screen.getAllByRole("button", { name: "Selecionar" })).toHaveLength(
    boardNames.length,
  );
});

// BS05	Retorno de uma lista vazia
test("BS05: Retorna uma lista vazia", async () => {
  //Arrange
  const jsonSimulado = vi.fn().mockResolvedValue([]);
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  //Act

  await act(async () => {
    render(<BoardsPage token="token-1234" />);
  });

  const titulo = screen.getByRole("heading", {
    name: "Bem vindo",
    level: 1,
  });

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();
  expect(titulo).toBeInTheDocument();
  expect(
    screen.queryAllByRole("button", {
      name: "Selecionar",
    }),
  ).toHaveLength(0);
});

vi.mock("./BoardPage.jsx", () => ({
  default: function BoardPageSimulado() {
    return <h1>Board Selecionado</h1>;
  },
}));

// BS06	Seleção de um board

// BS07	Envio do boardId e token ao BoardPage

// BS08	Retorno à listagem de boards

// BS09	Erro HTTP

// BS10	Falha de conexão

// BS11	Falha na interpretação do JSON

// BS12	Nova requisição após alteração do token
