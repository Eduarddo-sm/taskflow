// @vitest-environment jsdom
import { test, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";

afterEach(cleanup);

function Formulario({ onEntrar }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    onEntrar(email, senha);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        aria-label="E-mail"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />

      <input
        type="password"
        aria-label="Senha"
        value={senha}
        onChange={(event) => setSenha(event.target.value)}
      />

      <button type="submit">Entrar</button>
    </form>
  );
}

test("Deve enviar as credenciais preenchidas pelo usuario", async () => {
  //Arrange
  const usuario = userEvent.setup();
  const onEntrar = vi.fn();

  render(<Formulario onEntrar={onEntrar} />);

  //Act
  const inputEmail = screen.getByRole("textbox", {
    name: "E-mail",
  });
  const inputPassword = screen.getByLabelText("Senha");
  const button = screen.getByRole("button", {
    name: "Entrar",
  });

  //Assert - Estado Inicial
  expect(inputEmail).toHaveValue("");
  expect(inputPassword).toHaveValue("");
  expect(onEntrar).not.toHaveBeenCalled();

  //Act - Preenchimento
  await usuario.type(inputEmail, "test@gmail.com");
  await usuario.type(inputPassword, "123321");

  //Assert - Estado Atualizado
  expect(inputEmail).toHaveValue("test@gmail.com");
  expect(inputPassword).toHaveValue("123321");
  expect(onEntrar).not.toHaveBeenCalled();

  //Act
  await usuario.click(button);

  //Assert - Envio das Credenciais
  expect(onEntrar).toHaveBeenCalledOnce();
  expect(onEntrar).toHaveBeenCalledWith("test@gmail.com", "123321");
});

test("Deve enviar as credenciais ao pressionar Enteder", async () => {
  //Arrange
  const usuario = userEvent.setup();
  const onEntrar = vi.fn();

  render(<Formulario onEntrar={onEntrar} />);

  //Act
  const inputEmail = screen.getByRole("textbox", {
    name: "E-mail",
  });
  const inputPassword = screen.getByLabelText("Senha");


  //Assert - Estado Inicial
  expect(inputEmail).toHaveValue("");
  expect(inputPassword).toHaveValue("");
  expect(onEntrar).not.toHaveBeenCalled();

  //Act - Preenchimento
  await usuario.type(inputEmail, "test@gmail.com");
  await usuario.type(inputPassword, "123321");

  //Assert - Estado Atualizado
  expect(inputEmail).toHaveValue("test@gmail.com");
  expect(inputPassword).toHaveValue("123321");
  expect(onEntrar).not.toHaveBeenCalled();

  //Act
  await usuario.keyboard("{Enter}");

  //Assert - Envio das Credenciais
  expect(onEntrar).toHaveBeenCalled();
  expect(onEntrar).toHaveBeenCalledWith("test@gmail.com", "123321");
});
