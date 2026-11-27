/// Elementos principais da tela
const canvas = document.getElementById("tela-jogo");
const contexto = canvas.getContext("2d");

const subtituloCenario = document.getElementById("subtitulo-cenario");
const valorPontos = document.getElementById("valor-pontos");
const valorTempo = document.getElementById("valor-tempo");
const mensagemStatus = document.getElementById("mensagem-status");
const botaoTema = document.getElementById("botao-tema");

// Elementos das janelas de desafio e vitória
const modalMatematica = document.getElementById("modal-matematica");
const badgeChances = document.getElementById("badge-chances");
const textoPergunta = document.getElementById("texto-pergunta");
const opcoesResposta = document.getElementById("opcoes-resposta");
const feedbackConta = document.getElementById("feedback-conta");

const modalVitoria = document.getElementById("modal-vitoria");
const resumoFinal = document.getElementById("resumo-final");
const botaoReiniciar = document.getElementById("botao-reiniciar");

// Estado geral do jogo
let faseAtual = 0;
let pontos = 0;
let tempoInicioMs = Date.now();
let jogoPausado = false;
let jogoFinalizado = false;
let chancesRestantes = 3;
let contaAtual = null;

// Física simples
const GRAVIDADE = 0.55;
const VELOCIDADE_ANDAR = 3.8;
const FORCA_PULO = -10.8;

// Personagem Fogo Vermelho (gota de fogo com braços, mãos, pernas e pés)
const fogo = {
  nome: "Fogo",
  x: 40,
  y: 300,
  largura: 34,
  altura: 48,
  vx: 0,
  vy: 0,
  noChao: false,
  corPrincipal: "#dc2626",
  corBrilho: "#facc15",
  corMembros: "#991b1b"
};

// Personagem Gota d'Água (gota azul com braços, mãos, pernas e pés)
const agua = {
  nome: "Água",
  x: 85,
  y: 300,
  largura: 34,
  altura: 48,
  vx: 0,
  vy: 0,
  noChao: false,
  corPrincipal: "#0284c7",
  corBrilho: "#bae6fd",
  corMembros: "#0369a1"
};

// Controle de teclas e botões pressionados
const controles = {
  fogoEsquerda: false,
  fogoDireita: false,
  aguaEsquerda: false,
  aguaDireita: false
};

// Definição das 10 fases com Porta Gigante (largura 82, altura 112)
const fases = [
  {
    cenario: "Caverna de Cristal",
    tipoFundo: "caverna",
    inicioFogo: { x: 35, y: 320 },
    inicioAgua: { x: 85, y: 320 },
    porta: { x: 695, y: 258, largura: 82, altura: 112 },
    plataformas: [
      { x: 0, y: 370, largura: 800, altura: 50 },
      { x: 240, y: 300, largura: 130, altura: 20 },
      { x: 460, y: 260, largura: 130, altura: 20 }
    ],
    pocas: [
      { x: 250, y: 362, largura: 110, altura: 10, tipo: "fogo" },
      { x: 470, y: 362, largura: 110, altura: 10, tipo: "agua" }
    ]
  },
  {
    cenario: "Castelo Antigo",
    tipoFundo: "castelo",
    inicioFogo: { x: 35, y: 320 },
    inicioAgua: { x: 85, y: 320 },
    porta: { x: 695, y: 118, largura: 82, altura: 112 },
    plataformas: [
      { x: 0, y: 370, largura: 800, altura: 50 },
      { x: 180, y: 310, largura: 140, altura: 20 },
      { x: 390, y: 260, largura: 150, altura: 20 },
      { x: 600, y: 230, largura: 200, altura: 20 }
    ],
    pocas: [
      { x: 200, y: 362, largura: 160, altura: 10, tipo: "agua" },
      { x: 420, y: 362, largura: 160, altura: 10, tipo: "fogo" }
    ]
  },
  {
    cenario: "Laboratório Subterrâneo",
    tipoFundo: "laboratorio",
    inicioFogo: { x: 35, y: 320 },
    inicioAgua: { x: 85, y: 320 },
    porta: { x: 695, y: 258, largura: 82, altura: 112 },
    plataformas: [
      { x: 0, y: 370, largura: 800, altura: 50 },
      { x: 150, y: 295, largura: 110, altura: 20 },
      { x: 340, y: 250, largura: 120, altura: 20 },
      { x: 530, y: 295, largura: 110, altura: 20 }
    ],
    pocas: [
      { x: 160, y: 362, largura: 140, altura: 10, tipo: "fogo" },
      { x: 350, y: 362, largura: 120, altura: 10, tipo: "agua" },
      { x: 510, y: 362, largura: 140, altura: 10, tipo: "fogo" }
    ]
  },
  {
    cenario: "Caverna Profunda",
    tipoFundo: "caverna",
    inicioFogo: { x: 35, y: 145 },
    inicioAgua: { x: 85, y: 145 },
    porta: { x: 695, y: 258, largura: 82, altura: 112 },
    plataformas: [
      { x: 0, y: 200, largura: 220, altura: 20 },
      { x: 280, y: 250, largura: 160, altura: 20 },
      { x: 500, y: 300, largura: 130, altura: 20 },
      { x: 0, y: 370, largura: 800, altura: 50 }
    ],
    pocas: [
      { x: 180, y: 362, largura: 170, altura: 10, tipo: "agua" },
      { x: 410, y: 362, largura: 170, altura: 10, tipo: "fogo" }
    ]
  },
  {
    cenario: "Torre do Castelo",
    tipoFundo: "castelo",
    inicioFogo: { x: 35, y: 320 },
    inicioAgua: { x: 85, y: 320 },
    porta: { x: 45, y: 58, largura: 82, altura: 112 },
    plataformas: [
      { x: 0, y: 370, largura: 800, altura: 50 },
      { x: 560, y: 300, largura: 180, altura: 20 },
      { x: 330, y: 240, largura: 170, altura: 20 },
      { x: 30, y: 170, largura: 230, altura: 20 }
    ],
    pocas: [
      { x: 220, y: 362, largura: 140, altura: 10, tipo: "fogo" },
      { x: 380, y: 362, largura: 140, altura: 10, tipo: "agua" }
    ]
  },
  {
    cenario: "Sala dos Reatores",
    tipoFundo: "laboratorio",
    inicioFogo: { x: 35, y: 320 },
    inicioAgua: { x: 85, y: 320 },
    porta: { x: 695, y: 98, largura: 82, altura: 112 },
    plataformas: [
      { x: 0, y: 370, largura: 800, altura: 50 },
      { x: 140, y: 310, largura: 110, altura: 20 },
      { x: 310, y: 260, largura: 110, altura: 20 },
      { x: 480, y: 210, largura: 110, altura: 20 },
      { x: 630, y: 210, largura: 170, altura: 20 }
    ],
    pocas: [
      { x: 160, y: 362, largura: 180, altura: 10, tipo: "agua" },
      { x: 390, y: 362, largura: 220, altura: 10, tipo: "fogo" }
    ]
  },
  {
    cenario: "Mina de Rubi e Safira",
    tipoFundo: "caverna",
    inicioFogo: { x: 35, y: 320 },
    inicioAgua: { x: 720, y: 320 },
    porta: { x: 359, y: 98, largura: 82, altura: 112 },
    plataformas: [
      { x: 0, y: 370, largura: 800, altura: 50 },
      { x: 110, y: 300, largura: 130, altura: 20 },
      { x: 560, y: 300, largura: 130, altura: 20 },
      { x: 280, y: 210, largura: 240, altura: 20 }
    ],
    pocas: [
      { x: 160, y: 362, largura: 180, altura: 10, tipo: "fogo" },
      { x: 460, y: 362, largura: 180, altura: 10, tipo: "agua" }
    ]
  },
  {
    cenario: "Muralha Antiga",
    tipoFundo: "castelo",
    inicioFogo: { x: 35, y: 320 },
    inicioAgua: { x: 85, y: 320 },
    porta: { x: 695, y: 258, largura: 82, altura: 112 },
    plataformas: [
      { x: 0, y: 370, largura: 800, altura: 50 },
      { x: 170, y: 295, largura: 95, altura: 20 },
      { x: 350, y: 255, largura: 95, altura: 20 },
      { x: 520, y: 295, largura: 95, altura: 20 }
    ],
    pocas: [
      { x: 160, y: 362, largura: 140, altura: 10, tipo: "agua" },
      { x: 330, y: 362, largura: 140, altura: 10, tipo: "fogo" },
      { x: 495, y: 362, largura: 140, altura: 10, tipo: "agua" }
    ]
  },
  {
    cenario: "Câmara de Energia",
    tipoFundo: "laboratorio",
    inicioFogo: { x: 35, y: 145 },
    inicioAgua: { x: 85, y: 145 },
    porta: { x: 695, y: 88, largura: 82, altura: 112 },
    plataformas: [
      { x: 0, y: 200, largura: 180, altura: 20 },
      { x: 250, y: 270, largura: 110, altura: 20 },
      { x: 440, y: 270, largura: 110, altura: 20 },
      { x: 615, y: 200, largura: 185, altura: 20 },
      { x: 0, y: 370, largura: 800, altura: 50 }
    ],
    pocas: [
      { x: 160, y: 362, largura: 220, altura: 10, tipo: "fogo" },
      { x: 420, y: 362, largura: 220, altura: 10, tipo: "agua" }
    ]
  },
  {
    cenario: "Salão Final dos Elementos",
    tipoFundo: "castelo",
    inicioFogo: { x: 35, y: 320 },
    inicioAgua: { x: 85, y: 320 },
    porta: { x: 695, y: 78, largura: 82, altura: 112 },
    plataformas: [
      { x: 0, y: 370, largura: 800, altura: 50 },
      { x: 150, y: 305, largura: 100, altura: 20 },
      { x: 310, y: 250, largura: 100, altura: 20 },
      { x: 470, y: 195, largura: 100, altura: 20 },
      { x: 630, y: 190, largura: 170, altura: 20 }
    ],
    pocas: [
      { x: 150, y: 362, largura: 150, altura: 10, tipo: "fogo" },
      { x: 320, y: 362, largura: 150, altura: 10, tipo: "agua" },
      { x: 490, y: 362, largura: 140, altura: 10, tipo: "fogo" }
    ]
  }
];

// Carrega uma fase e posiciona Fogo e Água no início dela
function iniciarFase(indice) {
  faseAtual = indice;
  const dadosFase = fases[faseAtual];

  fogo.x = dadosFase.inicioFogo.x;
  fogo.y = dadosFase.inicioFogo.y;
  fogo.vx = 0;
  fogo.vy = 0;

  agua.x = dadosFase.inicioAgua.x;
  agua.y = dadosFase.inicioAgua.y;
  agua.vx = 0;
  agua.vy = 0;

  jogoPausado = false;
  modalMatematica.classList.add("oculto");
  subtituloCenario.textContent = `Fase ${faseAtual + 1} de ${fases.length} • ${dadosFase.cenario}`;
  enviarAlturaPortal();
}

// Gera uma conta de multiplicação ou divisão que fica mais difícil conforme a fase sobe
function gerarContaMatematica(numeroFase) {
  const ehMultiplicacao = Math.random() < 0.5;
  let pergunta = "";
  let respostaCerta = 0;
  let explicacao = "";

  if (ehMultiplicacao) {
    const fatorA = Math.floor(Math.random() * (4 + numeroFase)) + 2;
    const fatorB = Math.floor(Math.random() * 8) + 2;
    respostaCerta = fatorA * fatorB;
    pergunta = `Quanto é ${fatorA} × ${fatorB}?`;
    explicacao = `${fatorA} vezes ${fatorB} é igual a ${respostaCerta}.`;
  } else {
    const divisor = Math.floor(Math.random() * (4 + Math.floor(numeroFase / 2))) + 2;
    const quociente = Math.floor(Math.random() * 8) + 2;
    const dividendo = divisor * quociente;
    respostaCerta = quociente;
    pergunta = `Quanto é ${dividendo} ÷ ${divisor}?`;
    explicacao = `${dividendo} dividido por ${divisor} dá ${respostaCerta} (porque ${divisor} × ${respostaCerta} = ${dividendo}).`;
  }

  const opcoes = new Set([respostaCerta]);
  while (opcoes.size < 4) {
    const desvio = Math.floor(Math.random() * 9) - 4;
    const candidata = respostaCerta + desvio;
    if (candidata > 0 && candidata !== respostaCerta) {
      opcoes.add(candidata);
    }
  }

  const listaEmbaralhada = Array.from(opcoes).sort(() => Math.random() - 0.5);

  return {
    pergunta,
    respostaCerta,
    explicacao,
    opcoes: listaEmbaralhada
  };
}

// Abre o desafio de Matemática quando os dois personagens chegam juntos à porta gigante
function abrirDesafioPortal() {
  jogoPausado = true;
  chancesRestantes = 3;
  contaAtual = gerarContaMatematica(faseAtual + 1);

  badgeChances.textContent = `Chances restantes: ${chancesRestantes}`;
  textoPergunta.textContent = contaAtual.pergunta;
  feedbackConta.textContent = "";
  opcoesResposta.innerHTML = "";

  contaAtual.opcoes.forEach((valor) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "botao-opcao";
    botao.textContent = valor;
    botao.addEventListener("click", () => verificarResposta(valor));
    opcoesResposta.appendChild(botao);
  });

  modalMatematica.classList.remove("oculto");
  enviarAlturaPortal();
}

// Verifica se o jogador acertou a conta ou gastou uma das 3 chances
function verificarResposta(valorEscolhido) {
  if (!contaAtual) return;

  if (valorEscolhido === contaAtual.respostaCerta) {
    const ganho = chancesRestantes * 50;
    pontos += ganho;
    valorPontos.textContent = pontos;

    feedbackConta.style.color = "var(--cor-sucesso)";
    feedbackConta.textContent = `Acertou! ${contaAtual.explicacao} (+${ganho} pontos)`;
    mensagemStatus.textContent = `Muito bem! ${contaAtual.explicacao}`;

    setTimeout(() => {
      if (faseAtual + 1 < fases.length) {
        iniciarFase(faseAtual + 1);
      } else {
        finalizarJogo();
      }
    }, 1100);
  } else {
    chancesRestantes -= 1;
    badgeChances.textContent = `Chances restantes: ${chancesRestantes}`;
    feedbackConta.style.color = "var(--cor-erro)";

    if (chancesRestantes > 0) {
      feedbackConta.textContent = `Ainda não é ${valorEscolhido}. Tente de novo! Você tem ${chancesRestantes} chance(s).`;
    } else {
      feedbackConta.textContent = `Acabaram as chances! ${contaAtual.explicacao} Voltando ao início da fase...`;
      mensagemStatus.textContent = `Você errou 3 vezes a conta (${contaAtual.explicacao}) e voltou ao início da fase.`;

      setTimeout(() => {
        iniciarFase(faseAtual);
      }, 1600);
    }
  }
}

// Mostra a tela final e avisa o portal que o jogo terminou
function finalizarJogo() {
  jogoPausado = true;
  jogoFinalizado = true;
  modalMatematica.classList.add("oculto");

  const tempoTotalMs = Date.now() - tempoInicioMs;
  const maximoPontos = fases.length * 150;

  resumoFinal.textContent = `Vocês completaram todas as 10 fases com ${pontos} de ${maximoPontos} pontos!`;
  modalVitoria.classList.remove("oculto");

  window.parent.postMessage(
    {
      type: "vrgame:finish",
      score: pontos,
      maxScore: maximoPontos,
      timeMs: tempoTotalMs,
      detail: { jogo: "fogo-e-agua-o-portal-da-matematica" }
    },
    "*"
  );

  enviarAlturaPortal();
}

// Verifica colisão retangular simples
function colidiu(retA, retB) {
  return (
    retA.x < retB.x + retB.largura &&
    retA.x + retA.largura > retB.x &&
    retA.y < retB.y + retB.altura &&
    retA.y + retA.altura > retB.y
  );
}

// Atualiza movimento e regras de cada personagem
function atualizarPersonagem(personagem, esquerda, direita) {
  if (esquerda) {
    personagem.vx = -VELOCIDADE_ANDAR;
  } else if (direita) {
    personagem.vx = VELOCIDADE_ANDAR;
  } else {
    personagem.vx = 0;
  }

  personagem.x += personagem.vx;

  if (personagem.x < 0) personagem.x = 0;
  if (personagem.x + personagem.largura > canvas.width) {
    personagem.x = canvas.width - personagem.largura;
  }

  personagem.vy += GRAVIDADE;
  personagem.y += personagem.vy;
  personagem.noChao = false;

  const dadosFase = fases[faseAtual];

  for (const plat of dadosFase.plataformas) {
    if (
      personagem.vy >= 0 &&
      personagem.x + personagem.largura > plat.x &&
      personagem.x < plat.x + plat.largura &&
      personagem.y + personagem.altura >= plat.y &&
      personagem.y + personagem.altura - personagem.vy <= plat.y + 8
    ) {
      personagem.y = plat.y - personagem.altura;
      personagem.vy = 0;
      personagem.noChao = true;
    }
  }

  for (const poca of dadosFase.pocas) {
    if (colidiu(personagem, poca)) {
      const ehFogoNaAgua = personagem.nome === "Fogo" && poca.tipo === "agua";
      const ehAguaNoFogo = personagem.nome === "Água" && poca.tipo === "fogo";

      if (ehFogoNaAgua || ehAguaNoFogo) {
        mensagemStatus.textContent = `Ops! ${personagem.nome} tocou no elemento oposto e voltou ao início da fase.`;
        iniciarFase(faseAtual);
        return;
      }
    }
  }
}

// Desenha o fundo diferente para Caverna, Castelo ou Laboratório
function desenharCenario(tipoFundo) {
  if (tipoFundo === "caverna") {
    contexto.fillStyle = "#1e1b4b";
    contexto.fillRect(0, 0, canvas.width, canvas.height);

    contexto.fillStyle = "#4338ca";
    for (let i = 60; i < 780; i += 170) {
      contexto.beginPath();
      contexto.moveTo(i, 370);
      contexto.lineTo(i + 20, 270);
      contexto.lineTo(i + 40, 370);
      contexto.fill();
    }
  } else if (tipoFundo === "castelo") {
    contexto.fillStyle = "#292524";
    contexto.fillRect(0, 0, canvas.width, canvas.height);

    contexto.fillStyle = "#44403c";
    for (let i = 100; i < 750; i += 220) {
      contexto.fillRect(i, 90, 50, 90);
      contexto.beginPath();
      contexto.arc(i + 25, 90, 25, Math.PI, 0);
      contexto.fill();
    }
  } else {
    contexto.fillStyle = "#0f172a";
    contexto.fillRect(0, 0, canvas.width, canvas.height);

    contexto.strokeStyle = "#1e293b";
    contexto.lineWidth = 4;
    for (let x = 80; x < 760; x += 160) {
      contexto.strokeRect(x, 60, 70, 110);
    }
  }
}

// Desenha a Porta Gigante com arco dourado, folhas duplas e maçanetas
function desenharPortaGigante(porta) {
  const raioTopo = porta.largura / 2;
  const inicioRetoY = porta.y + raioTopo;
  const alturaReto = porta.altura - raioTopo;

  // Moldura externa dourada gigante
  contexto.fillStyle = "#f59e0b";
  contexto.beginPath();
  contexto.arc(porta.x + raioTopo, inicioRetoY, raioTopo + 6, Math.PI, 0);
  contexto.lineTo(porta.x + porta.largura + 6, porta.y + porta.altura);
  contexto.lineTo(porta.x - 6, porta.y + porta.altura);
  contexto.closePath();
  contexto.fill();

  // Madeira interna da porta gigante
  contexto.fillStyle = "#451a03";
  contexto.beginPath();
  contexto.arc(porta.x + raioTopo, inicioRetoY, raioTopo, Math.PI, 0);
  contexto.lineTo(porta.x + porta.largura, porta.y + porta.altura);
  contexto.lineTo(porta.x, porta.y + porta.altura);
  contexto.closePath();
  contexto.fill();

  // Divisão central das duas folhas da porta
  contexto.strokeStyle = "#fbbf24";
  contexto.lineWidth = 3;
  contexto.beginPath();
  contexto.moveTo(porta.x + raioTopo, porta.y + 4);
  contexto.lineTo(porta.x + raioTopo, porta.y + porta.altura);
  contexto.stroke();

  // Duas maçanetas douradas
  contexto.fillStyle = "#fde047";
  contexto.beginPath();
  contexto.arc(porta.x + raioTopo - 8, porta.y + porta.altura * 0.62, 4, 0, Math.PI * 2);
  contexto.arc(porta.x + raioTopo + 8, porta.y + porta.altura * 0.62, 4, 0, Math.PI * 2);
  contexto.fill();

  // Placa de Matemática no topo da porta gigante
  contexto.fillStyle = "#1e293b";
  contexto.fillRect(porta.x + 14, inicioRetoY + 4, porta.largura - 28, 24);
  contexto.strokeStyle = "#fde047";
  contexto.lineWidth = 2;
  contexto.strokeRect(porta.x + 14, inicioRetoY + 4, porta.largura - 28, 24);

  contexto.fillStyle = "#fde047";
  contexto.font = "bold 15px sans-serif";
  contexto.textAlign = "center";
  contexto.fillText("×  ÷", porta.x + raioTopo, inicioRetoY + 21);
  contexto.textAlign = "left";
}

// Desenha o personagem em formato de GOTA (Fogo vermelho ou Água azul) com braços, mãos, pernas e pés
function desenharPersonagemGota(personagem) {
  const centroX = personagem.x + personagem.largura / 2;
  const topoY = personagem.y;
  const baseCorpoY = personagem.y + personagem.altura - 11;
  const raioCorpo = 13;

  // Movimento alternado das perninhas e bracinhos quando anda
  const passo = personagem.vx !== 0 ? Math.sin(Date.now() / 80) * 3.5 : 0;

  // --- PERNAS E PÉS ---
  contexto.strokeStyle = personagem.corMembros;
  contexto.lineWidth = 3.5;
  contexto.lineCap = "round";

  // Perna esquerda
  contexto.beginPath();
  contexto.moveTo(centroX - 5, baseCorpoY - 2);
  contexto.lineTo(centroX - 6 - passo, personagem.y + personagem.altura - 3);
  contexto.stroke();

  // Pé esquerdo
  contexto.fillStyle = personagem.corPrincipal;
  contexto.beginPath();
  contexto.ellipse(centroX - 8 - passo, personagem.y + personagem.altura - 2, 5, 2.8, 0, 0, Math.PI * 2);
  contexto.fill();

  // Perna direita
  contexto.beginPath();
  contexto.moveTo(centroX + 5, baseCorpoY - 2);
  contexto.lineTo(centroX + 6 + passo, personagem.y + personagem.altura - 3);
  contexto.stroke();

  // Pé direito
  contexto.beginPath();
  contexto.ellipse(centroX + 8 + passo, personagem.y + personagem.altura - 2, 5, 2.8, 0, 0, Math.PI * 2);
  contexto.fill();

  // --- BRAÇOS E MÃOS ---
  const ombroY = topoY + 21;

  // Braço esquerdo
  contexto.beginPath();
  contexto.moveTo(centroX - 10, ombroY);
  contexto.lineTo(centroX - 17, ombroY + 7 + passo);
  contexto.stroke();

  // Mão esquerda
  contexto.fillStyle = personagem.corPrincipal;
  contexto.beginPath();
  contexto.arc(centroX - 17, ombroY + 8 + passo, 3.3, 0, Math.PI * 2);
  contexto.fill();

  // Braço direito
  contexto.beginPath();
  contexto.moveTo(centroX + 10, ombroY);
  contexto.lineTo(centroX + 17, ombroY + 7 - passo);
  contexto.stroke();

  // Mão direita
  contexto.beginPath();
  contexto.arc(centroX + 17, ombroY + 8 - passo, 3.3, 0, Math.PI * 2);
  contexto.fill();

  // --- CORPO EM FORMATO DE GOTA ---
  contexto.fillStyle = personagem.corPrincipal;
  contexto.beginPath();
  contexto.moveTo(centroX, topoY);
  contexto.bezierCurveTo(
    centroX + 14,
    topoY + 14,
    centroX + raioCorpo,
    baseCorpoY - 12,
    centroX + raioCorpo,
    baseCorpoY - 10
  );
  contexto.arc(centroX, baseCorpoY - 10, raioCorpo, 0, Math.PI, false);
  contexto.bezierCurveTo(
    centroX - raioCorpo,
    baseCorpoY - 12,
    centroX - 14,
    topoY + 14,
    centroX,
    topoY
  );
  contexto.closePath();
  contexto.fill();

  // Brilho interno da gota (amarelo no fogo vermelho, azul claro na água)
  contexto.fillStyle = personagem.corBrilho;
  contexto.beginPath();
  contexto.ellipse(centroX - 4, topoY + 15, 2.5, 5, -0.3, 0, Math.PI * 2);
  contexto.fill();

  // --- OLHINHOS EXPRESSIVOS ---
  const olhoY = topoY + 21;
  contexto.fillStyle = "#ffffff";
  contexto.beginPath();
  contexto.arc(centroX - 4.5, olhoY, 3.5, 0, Math.PI * 2);
  contexto.arc(centroX + 4.5, olhoY, 3.5, 0, Math.PI * 2);
  contexto.fill();

  // Pupilas
  contexto.fillStyle = "#0f172a";
  contexto.beginPath();
  contexto.arc(centroX - 4, olhoY, 1.7, 0, Math.PI * 2);
  contexto.arc(centroX + 5, olhoY, 1.7, 0, Math.PI * 2);
  contexto.fill();
}

// Desenha todos os elementos da fase atual
function desenharJogo() {
  const dadosFase = fases[faseAtual];
  desenharCenario(dadosFase.tipoFundo);

  // Porta Gigante
  desenharPortaGigante(dadosFase.porta);

  // Plataformas
  contexto.fillStyle = "#64748b";
  for (const plat of dadosFase.plataformas) {
    contexto.fillRect(plat.x, plat.y, plat.largura, plat.altura);
  }

  // Poças de Fogo Vermelho e Água Azul
  for (const poca of dadosFase.pocas) {
    contexto.fillStyle = poca.tipo === "fogo" ? "#ef4444" : "#38bdf8";
    contexto.fillRect(poca.x, poca.y, poca.largura, poca.altura);
  }

  // Personagens Gota
  desenharPersonagemGota(fogo);
  desenharPersonagemGota(agua);
}

// Atualiza o cronômetro na barra superior
function atualizarCronometro() {
  if (jogoFinalizado) return;
  const segundosTotais = Math.floor((Date.now() - tempoInicioMs) / 1000);
  const minutos = String(Math.floor(segundosTotais / 60)).padStart(2, "0");
  const segundos = String(segundosTotais % 60).padStart(2, "0");
  valorTempo.textContent = `${minutos}:${segundos}`;
}

// Loop principal do jogo
function loopPrincipal() {
  if (!jogoPausado && !jogoFinalizado) {
    atualizarPersonagem(fogo, controles.fogoEsquerda, controles.fogoDireita);
    atualizarPersonagem(agua, controles.aguaEsquerda, controles.aguaDireita);

    const porta = fases[faseAtual].porta;
    if (colidiu(fogo, porta) && colidiu(agua, porta)) {
      abrirDesafioPortal();
    }
  }

  desenharJogo();
  atualizarCronometro();
  requestAnimationFrame(loopPrincipal);
}

// Controles de Teclado (Setas para Fogo, W/A/D para Água)
window.addEventListener("keydown", (evento) => {
  const tecla = evento.key.toLowerCase();

  if (tecla === "arrowleft") controles.fogoEsquerda = true;
  if (tecla === "arrowright") controles.fogoDireita = true;
  if (tecla === "arrowup" && fogo.noChao && !jogoPausado) {
    fogo.vy = FORCA_PULO;
    fogo.noChao = false;
  }

  if (tecla === "a") controles.aguaEsquerda = true;
  if (tecla === "d") controles.aguaDireita = true;
  if (tecla === "w" && agua.noChao && !jogoPausado) {
    agua.vy = FORCA_PULO;
    agua.noChao = false;
  }
});

window.addEventListener("keyup", (evento) => {
  const tecla = evento.key.toLowerCase();
  if (tecla === "arrowleft") controles.fogoEsquerda = false;
  if (tecla === "arrowright") controles.fogoDireita = false;
  if (tecla === "a") controles.aguaEsquerda = false;
  if (tecla === "d") controles.aguaDireita = false;
});

// Controles na tela (toque no celular ou clique com mouse)
document.querySelectorAll(".btn-controle").forEach((botao) => {
  const personagem = botao.dataset.personagem;
  const acao = botao.dataset.acao;

  const ativar = (e) => {
    e.preventDefault();
    if (personagem === "fogo") {
      if (acao === "esquerda") controles.fogoEsquerda = true;
      if (acao === "direita") controles.fogoDireita = true;
      if (acao === "pular" && fogo.noChao && !jogoPausado) {
        fogo.vy = FORCA_PULO;
        fogo.noChao = false;
      }
    } else {
      if (acao === "esquerda") controles.aguaEsquerda = true;
      if (acao === "direita") controles.aguaDireita = true;
      if (acao === "pular" && agua.noChao && !jogoPausado) {
        agua.vy = FORCA_PULO;
        agua.noChao = false;
      }
    }
  };

  const desativar = (e) => {
    e.preventDefault();
    if (personagem === "fogo") {
      if (acao === "esquerda") controles.fogoEsquerda = false;
      if (acao === "direita") controles.fogoDireita = false;
    } else {
      if (acao === "esquerda") controles.aguaEsquerda = false;
      if (acao === "direita") controles.aguaDireita = false;
    }
  };

  botao.addEventListener("mousedown", ativar);
  botao.addEventListener("mouseup", desativar);
  botao.addEventListener("mouseleave", desativar);
  botao.addEventListener("touchstart", ativar, { passive: false });
  botao.addEventListener("touchend", desativar);
});

// Alternar Tema Claro / Escuro
function aplicarTema(tema) {
  if (tema === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    botaoTema.textContent = "Tema Claro";
  } else {
    document.documentElement.removeAttribute("data-theme");
    botaoTema.textContent = "Tema Escuro";
  }
}

botaoTema.addEventListener("click", () => {
  const atualEscuro = document.documentElement.getAttribute("data-theme") === "dark";
  aplicarTema(atualEscuro ? "light" : "dark");
});

// Botão de reiniciar após vencer as 10 fases
botaoReiniciar.addEventListener("click", () => {
  pontos = 0;
  valorPontos.textContent = "0";
  tempoInicioMs = Date.now();
  jogoFinalizado = false;
  modalVitoria.classList.add("oculto");
  iniciarFase(0);
});

// Contrato de comunicação com o portal escolar (vrgame)
function enviarAlturaPortal() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme" && dados.theme) {
    aplicarTema(dados.theme);
  }

  if (dados.type === "vrgame:fullscreen") {
    enviarAlturaPortal();
  }
});

window.addEventListener("resize", enviarAlturaPortal);

// Inicialização do jogo
window.addEventListener("load", () => {
  iniciarFase(0);
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
  enviarAlturaPortal();
  requestAnimationFrame(loopPrincipal);
});