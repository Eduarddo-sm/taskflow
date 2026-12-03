// @vitest-environment jsdom
import { test, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";

afterEach(cleanup);

function Input() {
  const [email, setEmail] = useState("");

  return ( <input 
    type="email"
    aria-label="E-mail"
    value={email}
    onChange={(event)=> setEmail(event.target.value)}

  />);
}


test("Deve atualizar o valor do input ao digitar", async()=>{

    //Arrange
    const usuario = userEvent.setup();

    render(<Input />);

    const input = screen.getByRole("textbox", {
        name: "E-mail"
    });


    //Assert - Estado Inicial
   expect(input).toHaveValue("");

   //Act
   await usuario.type(input, "test@gmail.com");

   //Assert - Estado atualizado
   expect(input).toHaveValue("test@gmail.com");


});

test("Deve limpar o valor do input", async()=>{

    //Arrange
    const usuario = userEvent.setup();

    render(<Input />);

    const input = screen.getByRole("textbox", {
        name: "E-mail"
    });

    //Assert - Estado inicial
    expect(input).toHaveValue("");

    //Act
    await usuario.type(input, "test@gmail.com");

    //Assert - Estado Atualizado
    expect(input).toHaveValue("test@gmail.com");

    //Act
    await usuario.clear(input);

    //Assert - Estado Final
    expect(input).toHaveValue("");

})


