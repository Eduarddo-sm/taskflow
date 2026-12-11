// @vitest-environment jsdom
import { test, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, within, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { userEvent } from "@testing-library/user-event";

import BoardsPage from "./BoardsPage.jsx";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

vi.mock("./BoardPage.jsx", () => ({
  default: function BoardPageSimulado({ boardId, token, onVoltar }) {
    return (
      <>
        <h1>Board Selecionado</h1>
        <p>Board ID: {boardId}</p>
        <p>Token: {token}</p>
        <button onClick={onVoltar}>Voltar</button>
      </>
    );
  },
}));

const boardsSimulados = [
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
];

function simularBuscaBoardsSucesso(boards = boardsSimulados) {
  const jsonSimulado = vi.fn().mockResolvedValue(boards);

  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  return { fetchSimulado, jsonSimulado };
}

async function localizarBoard(boardName) {
  const nome = await screen.findByText(boardName);
  const card = nome.closest("div");
  const button = within(card).getByRole("button", {
    name: "Selecionar",
  });

  return { nome, card, button };
}

function localizarTitulo(nomeTitulo = "Bem vindo") {
  return screen.getByRole("heading", {
    name: nomeTitulo,
    level: 1,
  });
}

function simularErroHTTP(status = 500) {
  const jsonSimulado = vi.fn();
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: false,
    status,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  return { fetchSimulado, jsonSimulado };
}

function simularFalhaConexao(mensagem = "Failed to fetch") {
  const fetchSimulado = vi.fn().mockRejectedValue(new TypeError(mensagem));

  vi.stubGlobal("fetch", fetchSimulado);

  return fetchSimulado;
}

function simularJSONInvalido(mensagem = "JSON inválido") {
  const jsonSimulado = vi.fn().mockRejectedValue(new SyntaxError(mensagem));
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  return { jsonSimulado, fetchSimulado };
}

function simularConsoleLog() {
  return vi.spyOn(console, "log").mockImplementation(() => {});
}

function montarOpcoesHTTP(token = "token-123") {
  return expect.objectContaining({
    method: "GET",
    headers: expect.objectContaining({
      Authorization: `Bearer ${token}`,
    }),
  });
}

// BS01	Renderização inicial
test("BS01: Teste de renderização", async () => {
  //Arrange
  const token = "token-123";
  const { fetchSimulado } = simularBuscaBoardsSucesso([]);

  await act(async () => {
    render(<BoardsPage token={token} />);
  });

  //Assert + Act
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(localizarTitulo()).toBeInTheDocument();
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

  render(<BoardsPage token="token-123" />);

  //Act
  await screen.findByText("Board Test");

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(fetchSimulado).toHaveBeenCalledWith(
    "http://localhost:3000/api/boards/",
    montarOpcoesHTTP("token-123"),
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
    const { nome, button } = await localizarBoard(boardName);

    expect(nome).toBeInTheDocument();
    expect(button).toBeInTheDocument();
  }

  expect(screen.getAllByRole("button", { name: "Selecionar" })).toHaveLength(
    boardNames.length,
  );
});

// BS05	Retorno de uma lista vazia
test("BS05: Retorna uma lista vazia", async () => {
  //Arrange
  const { fetchSimulado, jsonSimulado } = simularBuscaBoardsSucesso([]);

  //Act

  await act(async () => {
    render(<BoardsPage token="token-1234" />);
  });

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();
  expect(localizarTitulo("Bem vindo")).toBeInTheDocument();
  expect(
    screen.queryAllByRole("button", {
      name: "Selecionar",
    }),
  ).toHaveLength(0);
});

// BS06	Seleção de um board
test("BS06: Seleção de um board", async () => {
  //Arrange
  const { jsonSimulado, fetchSimulado } = simularBuscaBoardsSucesso();
  const usuario = userEvent.setup();

  render(<BoardsPage token="token-123" />);

  const { button } = await localizarBoard("Projeto TaskFlow");

  //Assert
  expect(localizarTitulo("Bem vindo")).toBeInTheDocument();
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();

  //Act
  await usuario.click(button);

  //Assert
  expect(localizarTitulo("Board Selecionado")).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Bem vindo", level: 1 }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryAllByRole("button", {
      name: "Selecionar",
    }),
  ).toHaveLength(0);
});

// BS07	Envio do boardId e token ao BoardPage
test("BS07: Envio do boardId e token ao BoardPage", async () => {
  //Arrange
  const usuario = userEvent.setup();
  simularBuscaBoardsSucesso();

  render(<BoardsPage token="token-123" />);

  const { button } = await localizarBoard("Projeto TaskFlow");

  //Act
  await usuario.click(button);

  //Assert
  expect(localizarTitulo("Board Selecionado")).toBeInTheDocument();
  expect(screen.getByText("Board ID: board-1234")).toBeInTheDocument();
  expect(screen.getByText("Token: token-123")).toBeInTheDocument();
  expect(screen.queryAllByRole("paragraph")).toHaveLength(2);
});

// BS08	Retorno à listagem de boards
test("BS08: Retorno à listagem de boards", async () => {
  //Arrange
  const usuario = userEvent.setup();
  const { fetchSimulado, jsonSimulado } = simularBuscaBoardsSucesso();

  render(<BoardsPage token="token-123" />);

  const { button } = await localizarBoard("Projeto TaskFlow");

  //Act

  await usuario.click(button);

  //Assert
  expect(localizarTitulo("Board Selecionado")).toBeInTheDocument();
  expect(screen.getByText(/token-123/i)).toBeInTheDocument();

  //Arrange + Act
  const buttonVoltar = screen.getByRole("button", { name: "Voltar" });
  await usuario.click(buttonVoltar);
  
  const boardNameB = await screen.findByText(/Projeto TaskFlow/i);

  //Assert
  expect(localizarTitulo("Bem vindo")).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", {
      name: "Board Selecionado",
    }),
  ).not.toBeInTheDocument();
  expect(boardNameB).toBeInTheDocument();
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();
  expect(
    screen.getAllByRole("button", {
      name: "Selecionar",
    }),
  ).toHaveLength(3);
});

// BS09	Erro HTTP
test("BS09: Erro HTTP", async () => {
  const { fetchSimulado, jsonSimulado } = simularErroHTTP(500);

  const consoleSimulado = simularConsoleLog();

  await act(async () => {
    render(<BoardsPage token="token-123" />);
  });

  //Act + Assert;
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).not.toHaveBeenCalled();
  expect(consoleSimulado).toHaveBeenCalledOnce();
  expect(consoleSimulado).toHaveBeenCalledWith(
    expect.objectContaining({
      message: "Falha ao buscar dados",
    }),
  );
  expect(localizarTitulo("Bem vindo")).toBeInTheDocument();
  expect(
    screen.queryAllByRole("button", {
      name: "Selecionar",
    }),
  ).toHaveLength(0);
});

// BS10	Falha de conexão
test("BS10: Deve dar falha de conexão", async () => {
  //Arrange
  const fetchSimulado = simularFalhaConexao();

  const consoleSimulado = simularConsoleLog();

  await act(async () => {
    render(<BoardsPage token="token-123" />);
  });

  //Act + Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(consoleSimulado).toHaveBeenCalledOnce();
  expect(consoleSimulado).toHaveBeenCalledWith(
    expect.objectContaining({
      message: "Failed to fetch",
    }),
  );
  expect(localizarTitulo("Bem vindo")).toBeInTheDocument();
  expect(screen.queryAllByRole("button", { name: "Selecionar" })).toHaveLength(
    0,
  );
});

// BS11	Falha na interpretação do JSON
test("BS11: Falha na interpretação do JSON", async () => {
  //Arrange + Act
  const { jsonSimulado, fetchSimulado } = simularJSONInvalido();

  const consoleSimulado = simularConsoleLog();

  await act(async () => {
    render(<BoardsPage token="token-123" />);
  });

  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();
  expect(consoleSimulado).toHaveBeenCalledWith(
    expect.objectContaining({
      message: "JSON inválido",
    }),
  );
  expect(consoleSimulado).toHaveBeenCalledOnce();
  expect(localizarTitulo("Bem vindo")).toBeInTheDocument();
  expect(screen.queryAllByRole("button", { name: "Selecionar" })).toHaveLength(
    0,
  );
});

// BS12	Nova requisição após alteração do token
test("BS12: Nova requisição após a alteração do token", async () => {
  const { fetchSimulado, jsonSimulado } = simularBuscaBoardsSucesso();

  const { rerender } = render(<BoardsPage token="token-123" />);

  const boardName = await screen.findByText(/Board Test/i);

  //Assert - Primeira requisição
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();
  expect(boardName).toBeInTheDocument();
  expect(fetchSimulado).toHaveBeenNthCalledWith(
    1,
    "http://localhost:3000/api/boards/",
    montarOpcoesHTTP(),
  );

  await act(async () => {
    rerender(<BoardsPage token="token-456" />);
  });

  const boardNameTwo = await screen.findByText("Board Test");

  //Assert
  expect(fetchSimulado).toHaveBeenCalledTimes(2);
  expect(jsonSimulado).toHaveBeenCalledTimes(2);
  expect(boardNameTwo).toBeInTheDocument();
  expect(fetchSimulado).toHaveBeenNthCalledWith(
    2,
    "http://localhost:3000/api/boards/",
    montarOpcoesHTTP("token-456"),
  );
});
