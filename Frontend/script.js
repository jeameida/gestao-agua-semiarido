"use strict";

const API = "https://gestao-agua-semiarido.onrender.com";
const TEMPO_LIMITE_MS = 60000;
const CHAVE_CONFIG = "ultimaConfiguracao";
/** Depois deste tempo, explica que o servidor pode estar iniciando. */
const AVISO_DEMORA_MS = 5000;

const ROTULOS_ALERTA = {
  OK: "Estoque em dia",
  ATENCAO: "Atenção, planeje a compra",
  CRITICO: "Crítico, compre agora",
};

const formulario = document.getElementById("formulario");
const botaoSalvar = document.getElementById("botao-salvar");
const botaoTentar = document.getElementById("botao-tentar");
const avisoConexao = document.getElementById("aviso-conexao");
const textoConexao = document.getElementById("texto-conexao");
const mensagem = document.getElementById("mensagem-formulario");
const statusResumo = document.getElementById("status-resumo");
const resumo = document.getElementById("resumo");
const alerta = document.getElementById("alerta");
const textoAlerta = document.getElementById("texto-alerta");

const formatoNumero = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const formatoMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

let temDados = false;
/** Campos que a pessoa já editou: o GET não os sobrescreve. */
const camposEditados = new Set();

/** Faz a requisição e devolve o JSON. Lança Error com mensagem pronta para a tela. */
async function chamarApi(caminho, opcoes = {}) {
  const demora = setTimeout(() => {
    statusResumo.textContent = "Aguardando o servidor. Ele pode levar até 1 minuto para iniciar…";
  }, AVISO_DEMORA_MS);

  let resposta;
  let dados;
  try {
    resposta = await fetch(API + caminho, {
      ...opcoes,
      signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
    });
    const corpo = await resposta.text();
    try {
      dados = JSON.parse(corpo);
    } catch {
      dados = null;
    }
  } catch (erro) {
    const falha = new Error(
      erro.name === "TimeoutError"
        ? "O servidor não respondeu em 60 segundos."
        : "Não foi possível conectar ao servidor. Verifique sua internet."
    );
    falha.conexao = true;
    throw falha;
  } finally {
    clearTimeout(demora);
  }

  if (resposta.status === 400 && dados?.erro) {
    throw new Error(dados.erro);
  }
  if (!resposta.ok || !dados) {
    const falha = new Error(`O servidor respondeu de forma inesperada (status ${resposta.status}).`);
    falha.conexao = resposta.status >= 500;
    throw falha;
  }
  return dados;
}

/** Apenas exibe os valores da API: nenhum cálculo é feito aqui. */
function mostrarDashboard(dados) {
  for (const elemento of document.querySelectorAll("[data-campo]")) {
    const valor = dados[elemento.dataset.campo];
    const formato = elemento.dataset.formato === "moeda" ? formatoMoeda : formatoNumero;
    elemento.textContent = typeof valor === "number" ? formato.format(valor) : "—";
  }

  const nivel = dados.alertaReposicaoGarrafao;
  if (Object.hasOwn(ROTULOS_ALERTA, nivel)) {
    alerta.dataset.alerta = nivel;
    textoAlerta.textContent = ROTULOS_ALERTA[nivel];
  } else {
    delete alerta.dataset.alerta;
    textoAlerta.textContent = "—";
  }

  temDados = true;
  resumo.classList.remove("desatualizado");
  avisoConexao.hidden = true;
  const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  statusResumo.textContent = `Atualizado às ${hora}.`;
}

function mostrarFalha(texto, conexao) {
  if (conexao) {
    textoConexao.textContent = texto;
    avisoConexao.hidden = false;
  }
  resumo.classList.toggle("desatualizado", temDados);
  statusResumo.textContent = temDados
    ? "Os valores exibidos podem estar desatualizados."
    : "Dados indisponíveis.";
}

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = `mensagem mensagem-${tipo}`;
  mensagem.hidden = !texto;
}

function ocupado(sim) {
  botaoSalvar.disabled = sim;
  botaoTentar.disabled = sim;
}

/** Escreve um valor no formulário usando vírgula decimal. */
function preencherCampo(nome, valor) {
  const campo = formulario.elements.namedItem(nome);
  if (campo && valor !== undefined && valor !== null) {
    campo.value = String(valor).replace(".", ",");
  }
}

async function carregarDashboard() {
  ocupado(true);
  statusResumo.textContent = "Carregando dados…";
  try {
    const dados = await chamarApi("/dashboard");
    mostrarDashboard(dados);
    // O GET só traz estes dois campos do formulário.
    for (const nome of ["pessoas", "garrafoesLacrados"]) {
      if (!camposEditados.has(nome)) preencherCampo(nome, dados[nome]);
    }
  } catch (erro) {
    mostrarFalha(erro.message, true);
  } finally {
    ocupado(false);
  }
}

function lerFormulario() {
  const config = {};
  for (const [nome, valor] of new FormData(formulario)) {
    config[nome] = nome === "modoConsumo"
      ? valor
      : Number(String(valor).trim().replace(",", "."));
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
      preencherCampo(nome, valor);
    }
  } catch {
    // Sem dados salvos ou inválidos: o formulário fica em branco.
  }
}

/* "1.000" viraria 1 na conversão, então o ponto de milhar é recusado. */
function validarMilhar(campo) {
  if (!["capacidadeCaixaLitros", "precoGarrafao"].includes(campo.name)) return;
  const temMilhar = /^\s*[1-9]\d{0,2}\.\d{3}\s*$/.test(campo.value);
  campo.setCustomValidity(temMilhar ? "Digite sem ponto de milhar. Exemplo: 1000" : "");
}

formulario.addEventListener("input", (evento) => {
  camposEditados.add(evento.target.name);
  validarMilhar(evento.target);
  mostrarMensagem("");
});

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  if (botaoSalvar.disabled) return;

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
    lembrarConfiguracao(config);
    camposEditados.clear();
    mostrarMensagem("Configuração salva. ", "sucesso");
    const atalho = document.createElement("a");
    atalho.href = "#resumo";
    atalho.textContent = "Ver resultado";
    mensagem.append(atalho);
  } catch (erro) {
    if (erro.conexao) {
      mostrarFalha(erro.message, true);
    } else {
      statusResumo.textContent = "A configuração não foi salva.";
    }
    mostrarMensagem(erro.message, "erro");
  } finally {
    ocupado(false);
    botaoSalvar.textContent = "Salvar configuração";
  }
});

botaoTentar.addEventListener("click", carregarDashboard);

restaurarConfiguracao();
carregarDashboard();