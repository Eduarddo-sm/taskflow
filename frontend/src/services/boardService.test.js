import { test, expect, vi, afterEach } from "vitest";
import { boardService } from "./boardService.js";

afterEach(() => {
  vi.unstubAllGlobals();
});


//Teste de GET do board 2
test("BoardService retorno de dados de um board", async () => {
  //Arrange
  const boardId = "board-123";
  const token = "token-123";
  const boardSimulado = {
    boardId: "board-123",
    boardName: "board-test",
    columns: [
      {
        boardId: "board-123",
        columnId: "column-123",
        columnName: "test",
        position: 1,
        tasks: [],
      },
    ],
  };

  const jsonSimulado = vi.fn().mockResolvedValue(boardSimulado);
  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  //Act
  const dados = await boardService(boardId, token);

  //Assert
  expect(fetchSimulado).toHaveBeenCalled();
  expect(jsonSimulado).toHaveBeenCalledOnce();
  expect(dados).toEqual(boardSimulado);
});


//Teste do GET do board
test("Lançar erro quando o board não for encontrado", async () => {
  //Arrange
  const boardId = "board-inexistente";
  const token = "token-123";

  const jsonSimulado = vi.fn();

  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: false,
    status: 404,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  //Act Assert

  await expect(boardService(boardId, token)).rejects.toThrow(
    "Falha ao buscar boards",
  );
  expect(jsonSimulado).not.toHaveBeenCalled();
  expect(fetchSimulado).toHaveBeenCalledOnce();
});

//Teste de json
test("json inválido", async () => {
  const jsonSimulado = vi
    .fn()
    .mockRejectedValue(new SyntaxError("JSON inválido"));

  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: jsonSimulado,
  });

  vi.stubGlobal("fetch", fetchSimulado);

  await expect(boardService("taskId", "token-123")).rejects.toThrow(
    "JSON inválido",
  );
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(jsonSimulado).toHaveBeenCalledOnce();
});


//Teste de Conexão
test("Lançar erro quando houver falha de conexão", async () => {
  //Arrange
  const boardId = "board-123";
  const token = "token-123";

  const fetchSimulado = vi
    .fn()
    .mockRejectedValue(new Error("Falha de conexão"));

  vi.stubGlobal("fetch", fetchSimulado);

  // Act + Assert
  await expect(boardService(boardId, token)).rejects.toThrow(
    "Falha de conexão",
  );
  expect(fetchSimulado).toHaveBeenCalledOnce();
});

//Teste de Parâmetros da Requisição
test("Verificar parâmetros da requisição", async () => {
  //Arrange
  const boardId = "boardId-123";
  const token = "token-123";

  const fetchSimulado = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: vi.fn().mockResolvedValue({})
  });

  vi.stubGlobal("fetch", fetchSimulado);

  //Act 
  await boardService(boardId, token); 
  
  //Assert
  expect(fetchSimulado).toHaveBeenCalledOnce();
  expect(fetchSimulado).toHaveBeenCalledWith(
    `http://localhost:3000/api/boards/${boardId}/`,
    expect.objectContaining({
      method: "GET",
      headers: expect.objectContaining({
        Authorization: `Bearer ${token}`,
      }),
    }),
  );
});

//Hard testing dos tipos de dados do parâmetro de requisição
test.each([[""], [" "], [123], [null], [undefined], [{}], [[]]])("Os tipos de entradas que devem ser invalidos", async (tipo) =>{

//Arrange
const boardId = tipo;
const token = "token-134";

const fetchSimulado = vi.fn();

vi.stubGlobal("fetch", fetchSimulado);


//Act Assert
await expect(boardService(boardId, token)).rejects.toThrow("BoardId inválido");
expect(fetchSimulado).not.toHaveBeenCalled();


})

//Hard testing dos tipos de dados do parâmetro de requisição
test.each([[""], [" "], [123], [null], [undefined], [{}], [[]]])("Validação dos tipos do token", async(tipo)=>{

  //Arrange
  const boardId= "boardId-123";
  const token = tipo;

  const fetchSimulado = vi.fn();

  vi.stubGlobal("fetch", fetchSimulado);

  //Act + Assert
  await expect(boardService(boardId, token)).rejects.toThrow("Token inválido");
  expect(fetchSimulado).not.toHaveBeenCalled();


})

