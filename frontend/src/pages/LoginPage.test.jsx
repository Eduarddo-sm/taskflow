// @vitest-environment jsdom
import { test, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";

import LoginPage from "./LoginPage.jsx";

//ID	Cenário	Status


afterEach(()=> {
    cleanup();
    vi.unstubAllGlobals();
});

//LG01	Renderização inicial do formulário	Pendente
test("LG01: Deve renderizar o formulário de login", ()=>{

    //Arrange + Act
    render(<LoginPage />);

    //Assert

    const title = screen.getByRole("heading", {
        name: "TaskFlow",
        level: 1
    });
    const inputEmail = screen.getByRole("textbox", {
        name: "Email"
    });
    const inputPassword = screen.getByLabelText(/password/i);
    const button = screen.getByRole("button", {
        name: "Entrar"
    });

    expect(title).toBeInTheDocument();
    expect(inputEmail).toBeInTheDocument()
    expect(inputPassword).toBeInTheDocument()
    expect(button).toBeInTheDocument()

});

// LG02	Preenchimento das credenciais	Pendente
// LG03	Envio correto dos parâmetros HTTP	Pendente
// LG04	Login bem-sucedido	Pendente
// LG05	Renderização do BoardsPage após login	Pendente
// LG06	Recebimento do token pelo BoardsPage	Pendente
// LG07	Erro HTTP na autenticação	Pendente
// LG08	Falha de conexão	Pendente
// LG09	Falha na interpretação do JSON	Pendente
// LG10	Permanência no formulário após uma falha	Pendente
