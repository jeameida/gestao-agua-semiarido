"use strict";

const API = "https://gestao-agua-semiarido.onrender.com";
const TEMPO_LIMITE_MS = 60000;
const CHAVE_CONFIG = "ultimaConfiguracao";

const formulario = document.getElementById("formulario");
const botaoSalvar = document.getElementById("botao-salvar");
const botaoTentar = document.getElementById("botao-tentar");
const avisoConexao = document.getElementById("aviso-conexao");
const textoConexao = document.getElementById("texto-conexao");
const mensagem = document.getElementById("mensagem-formulario");
const statusResumo = document.getElementById("status-resumo");
const cartoes = document.getElementById("cartoes");

const formatador = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
let temDados = false;

/** Faz a requisição e devolve o JSON. Lança Error com mensagem pronta para a tela. */
async function chamarApi(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(API + caminho, {
      ...opcoes,
      signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
    });
  } catch (erro) {
    const falha = new Error(
      erro.name === "TimeoutError"
        ? "O servidor demorou demais para responder. Tente novamente."
        : "Não foi possível conectar ao servidor. Verifique se ele está ligado em localhost:8080."
    );
    falha.conexao = true;
    throw falha;
  }

  const dados = await resposta.json().catch(() => null);

  if (resposta.status === 400 && dados?.erro) {
    throw new Error(dados.erro);
  }
  if (!resposta.ok || !dados) {
    throw new Error(`O servidor respondeu de forma inesperada (status ${resposta.status}).`);
  }
  return dados;
}

/** Apenas exibe os valores da API: nenhum cálculo é feito aqui. */
function mostrarDashboard(dados) {
  for (const elemento of document.querySelectorAll("[data-campo]")) {
    const valor = dados[elemento.dataset.campo];
    elemento.textContent = typeof valor === "number" ? formatador.format(valor) : "—";
  }
  temDados = true;
  cartoes.classList.remove("desatualizado");
  const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  statusResumo.textContent = `Atualizado às ${hora}.`;
}

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = `aviso aviso-${tipo}`;
  mensagem.hidden = !texto;
}

function mostrarFalhaConexao(texto) {
  textoConexao.textContent = texto;
  avisoConexao.hidden = false;
  cartoes.classList.toggle("desatualizado", temDados);
  statusResumo.textContent = temDados
    ? "Os valores abaixo podem estar desatualizados."
    : "Dados indisponíveis.";
}

function ocupado(sim) {
  botaoSalvar.disabled = sim;
  botaoTentar.disabled = sim;
}

async function carregarDashboard() {
  ocupado(true);
  statusResumo.textContent = "Carregando dados…";
  try {
    const dados = await chamarApi("/dashboard");
    mostrarDashboard(dados);
    avisoConexao.hidden = true;
    // O GET só traz estes dois campos do formulário.
    formulario.elements.pessoas.value = dados.pessoas;
    formulario.elements.garrafoesLacrados.value = dados.garrafoesLacrados;
  } catch (erro) {
    mostrarFalhaConexao(erro.message);
  } finally {
    ocupado(false);
  }
}

function lerFormulario() {
  const campos = new FormData(formulario);
  const config = {};
  for (const [nome, valor] of campos) {
    config[nome] = nome === "modoConsumo" ? valor : Number(valor);
  }
  return config;
}

/* A API não tem um GET da configuração, então o navegador lembra o último envio aceito. */
function lembrarConfiguracao(config) {
  try {
    localStorage.setItem(CHAVE_CONFIG, JSON.stringify(config));
  } catch {
    // Armazenamento bloqueado: o painel funciona normalmente sem ele.
  }
}

function restaurarConfiguracao() {
  try {
    const config = JSON.parse(localStorage.getItem(CHAVE_CONFIG)) ?? {};
    for (const [nome, valor] of Object.entries(config)) {
      const campo = formulario.elements.namedItem(nome);
      if (campo) campo.value = valor;
    }
  } catch {
    // Sem dados salvos ou inválidos: o formulário fica em branco.
  }
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const config = lerFormulario();
  mostrarMensagem("");
  ocupado(true);
  botaoSalvar.textContent = "Salvando…";

  try {
    const dados = await chamarApi("/configuracao", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    mostrarDashboard(dados);
    avisoConexao.hidden = true;
    lembrarConfiguracao(config);
    mostrarMensagem("Configuração salva.", "sucesso");
  } catch (erro) {
    if (erro.conexao) mostrarFalhaConexao(erro.message);
    mostrarMensagem(erro.message, "erro");
  } finally {
    ocupado(false);
    botaoSalvar.textContent = "Salvar configuração";
  }
});

formulario.addEventListener("input", () => mostrarMensagem(""));
botaoTentar.addEventListener("click", carregarDashboard);

restaurarConfiguracao();
carregarDashboard();
