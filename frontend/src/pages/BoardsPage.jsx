import { useState, useEffect } from "react";
import BoardPage from "./BoardPage.jsx";
import "./BoardsPage.css";

function BoardsPage({ token }) {
  const [boards, setBoards] = useState([]);
  const [boardSelecionado, setBoardSelecionado] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  async function buscarBoards() {
    setCarregando(true);
    setErro("");
    try {
      const response = await fetch("http://localhost:3000/api/boards/", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Falha ao buscar dados");
      }

      const dados = await response.json();

      setBoards(dados);
    } catch (error) {
      setErro(error.message);
      console.log(error);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarBoards();
  }, [token]);

  function handleVoltar() {
    setBoardSelecionado(null);
  }

  return (
    <>
      {boardSelecionado ? (
        <BoardPage
          boardId={boardSelecionado}
          token={token}
          onVoltar={handleVoltar}
        />
      ) : (
        <>
          <>
            <div className="boards-page">
              <header className="boards-header">
                <h1 className="boards-brand">TaskFlow</h1>
              </header>

              <main className="boards-content">
                <section className="boards-heading">
                  <div>
                    <h2>Meus projetos</h2>
                    <p>Gerencie seus projetos</p>
                  </div>
                </section>

                <section className="boards-grid" aria-label="Meus projetos">
                  {carregando ? (
                    <p role="status">
                      Você ainda não possui projetos disponíveis.
                    </p>
                  ) : (
                    <>
                      {erro ? (
                        <>
                          <p>Falha ao buscar boards...</p>
                        </>
                      ) : (
                        <>
                          {boards.map((item) => (
                            <article
                              className="board-card tf-surface"
                              key={item.boardId}
                            >
                              <h3>{item.board.boardName}</h3>

                              <button
                                type="button"
                                className="tf-button tf-button--secondary"
                                onClick={() =>
                                  setBoardSelecionado(item.boardId)
                                }
                              >
                                Abrir projeto
                              </button>
                            </article>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </section>
              </main>
            </div>
          </>
        </>
      )}
    </>
  );
}

export default BoardsPage;
