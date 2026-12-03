// @vitest-environment jsdom
import { test, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { userEvent } from "@testing-library/user-event";


afterEach(cleanup);

function Botao({ onEntrar }) {
  return <button onClick={onEntrar}>Entrar</button>;
}

test("Deve renderizar o botão Entrar", () => {
  //Arrange + Act
  render(<Botao />);

  //Assert
  const botao = screen.getByRole("button", {
    name: "Entrar",
  });

  expect(botao).toBeInTheDocument();
});

test("Não deve existir um botão Sair", () => {
  //Arrange + Act
  render(<Botao />);

  const botao = screen.queryByRole("button", {
    name: "Sair",
  });

  expect(botao).not.toBeInTheDocument();

});

test("Deve executar a função ao clicar em Entrar", async()=>{

    //Arrange
    const usuario = userEvent.setup();
    const onEntrar = vi.fn();

    render(<Botao onEntrar={onEntrar} />);


    const botao = screen.getByRole("button", {
        name: "Entrar"
    });

    //Act
    await usuario.click(botao);
    
    
    //Assert
    expect(onEntrar).toHaveBeenCalled();

})