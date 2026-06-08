// Configurações Gerais do Jogo
const CONFIG = {
  LARGURA: 800,
  ALTURA: 450,
  META_PONTOS: 10,
  TEMPO_LIMITE: 30
};

// Gerenciador de Estado Global
let jogo = {
  estado: "JOGANDO", // JOGANDO, GANHOU, PERDEU
  pontos: 0,
  tempoInicio: 0,
  tempoRestante: 0
};

// Objeto do Trator (Jogador)
let trator = {
  x: 50,
  y: 340,
  velocidade: 6,
  
  atualizar() {
    if (keyIsDown(RIGHT_ARROW) && this.x < CONFIG.LARGURA - 70) this.x += this.velocidade;
    if (keyIsDown(LEFT_ARROW) && this.x > 10) this.x -= this.velocidade;
    if (keyIsDown(UP_ARROW) && this.y > 310) this.y -= this.velocidade - 2;
    if (keyIsDown(DOWN_ARROW) && this.y < 390) this.y += this.velocidade - 2;
  },

  desenhar() {
    push();
    // Cabine
    fill(200, 240, 255, 180);
    rect(this.x + 25, this.y - 25, 30, 30, 5);
    // Chassi
    fill(220, 30, 30); 
    rect(this.x, this.y, 65, 30, 4); 
    rect(this.x + 20, this.y - 5, 40, 10); 
    // Escapamento
    fill(50);
    rect(this.x + 50, this.y - 35, 5, 20);
    // Rodas
    fill(30);
    circle(this.x + 15, this.y + 25, 32);
    circle(this.x + 50, this.y + 28, 24);
    fill(150);
    circle(this.x + 15, this.y + 25, 12);
    circle(this.x + 50, this.y + 28, 8);
    pop();
  }
};

// Objeto da Muda de Árvore (Alvo)
let muda = {
  x: 0,
  y: 0,
  coletada: false,

  reposicionar() {
    this.x = random(150, CONFIG.LARGURA - 100);
    this.y = random(320, 380);
    this.coletada = false;
  },

  desenhar() {
    push();
    noStroke();
    // Tronco
    fill(110, 60, 20);
    rect(this.x - 4, this.y, 8, 25, 2);
    // Copa da árvore
    fill(30, 160, 60);
    circle(this.x, this.y - 5, 28);
    fill(50, 190, 80);
    circle(this.x, this.y - 12, 20);
    pop();
  }
};

// Objeto da Fumaça Poluente (Obstáculo)
let fumaca = {
  x: 800,
  y: 330,
  velocidade: 5,

  atualizar() {
    this.x -= this.velocidade;
    if (this.x < -60) {
      this.x = CONFIG.LARGURA + random(50, 300);
      this.y = random(320, 390);
      this.velocidade = random(5, 8);
    }
  },

  desenhar() {
    push();
    fill(80, 80, 80, 220);
    noStroke();
    circle(this.x, this.y, 25);
    circle(this.x - 15, this.y + 5, 20);
    circle(this.x + 15, this.y + 2, 18);
    pop();
  }
};

// --- FUNÇÕES PRINCIPAIS DO P5.JS ---

function setup() {
  createCanvas(CONFIG.LARGURA, CONFIG.ALTURA);
  reiniciarJogo();
}

function draw() {
  if (jogo.estado === "JOGANDO") {
    loopPrincipal();
  } else {
    desenharTelaFinal();
  }
}

// Controla toda a lógica ativa do jogo
function loopPrincipal() {
  atualizarCronometro();
  desenharCenario();
  
  // Atualiza Entidades
  trator.atualizar();
  fumaca.atualizar();
  
  // Desenha Entidades
  muda.desenhar();
  trator.desenhar();
  fumaca.desenhar();
  
  checarColisoes();
  desenharHUD();
}

// --- FUNÇÕES DE LÓGICA AUXILIAR ---

function atualizarCronometro() {
  let tempoPassado = int((millis() - jogo.tempoInicio) / 1000);
  jogo.tempoRestante = CONFIG.TEMPO_LIMITE - tempoPassado;

  if (jogo.tempoRestante <= 0) {
    jogo.estado = "PERDEU";
  }
}

function checarColisoes() {
  // Colisão com a Muda (Centro do trator até o centro da muda)
  let distMuda = dist(trator.x + 35, trator.y + 20, muda.x, muda.y + 15);
  if (distMuda < 35 && !muda.coletada) {
    jogo.pontos++;
    muda.coletada = true;
    muda.reposicionar();
    
    if (jogo.pontos >= CONFIG.META_PONTOS) {
      jogo.estado = "GANHOU";
    }
  }

  // Colisão com a Fumaça
  let distFumaca = dist(trator.x + 35, trator.y + 15, fumaca.x, fumaca.y);
  if (distFumaca < 35) {
    jogo.estado = "PERDEU";
  }
}

function reiniciarJogo() {
  jogo.estado = "JOGANDO";
  jogo.pontos = 0;
  jogo.tempoInicio = millis();
  trator.x = 50;
  trator.y = 340;
  fumaca.x = CONFIG.LARGURA + 100;
  muda.reposicionar();
}

function keyPressed() {
  if (key === ' ' && jogo.estado !== "JOGANDO") {
    reiniciarJogo();
  }
}

// --- FUNÇÕES DE RENDERIZAÇÃO ESTÉTICA ---

function desenharCenario() {
  background(200, 230, 255); // Céu
  
  // Sol
  noStroke();
  fill(255, 223, 0, 200);
  circle(700, 80, 70);
  fill(255, 235, 100, 100);
  circle(700, 80, 90);

  // Montanhas
  fill(100, 180, 120);
  triangle(0, 300, 200, 180, 400, 300);
  triangle(300, 300, 550, 150, 800, 300);

  // Grama
  fill(80, 180, 90);
  rect(0, 280, CONFIG.LARGURA, 170);

  // Plantação Linha de Fundo
  fill(40, 140, 50);
  for (let i = 0; i < CONFIG.LARGURA; i += 50) {
    rect(i, 280, 20, 40, 5);
  }
}

function desenharHUD() {
  fill(255, 255, 255, 180);
  rect(0, 0, CONFIG.LARGURA, 60);

  fill(20, 80, 20);
  textAlign(CENTER);
  textSize(20);
  textStyle(BOLD);
  text("Agro Forte, Futuro Sustentável", CONFIG.LARGURA / 2, 25);
  
  textSize(12);
  textStyle(NORMAL);
  text("Use as SETAS para dirigir e desvie da fumaça cinza!", CONFIG.LARGURA / 2, 45);

  // Esquerda - Placar
  textAlign(LEFT);
  fill(0);
  textSize(14);
  textStyle(BOLD);
  text("🌱 Mudas: " + jogo.pontos + " / " + CONFIG.META_PONTOS, 20, 35);
  
  // Direita - Cronômetro
  textAlign(RIGHT);
  if (jogo.tempoRestante <= 5) fill(200, 0, 0);
  text("⏱️ Tempo: " + jogo.tempoRestante + "s", CONFIG.LARGURA - 20, 35);
}

function desenharTelaFinal() {
  background(40, 40, 40, 240);
  textAlign(CENTER, CENTER);
  
  if (jogo.estado === "GANHOU") {
    fill(50, 220, 100);
    textSize(40);
    textStyle(BOLD);
    text("🏆 VOCÊ VENCEU!", CONFIG.LARGURA / 2, CONFIG.ALTURA / 2 - 30);
    fill(255);
    textSize(18);
    textStyle(NORMAL);
    text("Parabéns! Você equilibrou a produção e o meio ambiente.", CONFIG.LARGURA / 2, CONFIG.ALTURA / 2 + 20);
  } else {
    fill(240, 70, 70);
    textSize(40);
    textStyle(BOLD);
    text("❌ FIM DE JOGO", CONFIG.LARGURA / 2, CONFIG.ALTURA / 2 - 30);
    fill(255);
    textSize(18);
    textStyle(NORMAL);
    text("O tempo acabou ou a poluição venceu o trator!", CONFIG.LARGURA / 2, CONFIG.ALTURA / 2 + 20);
  }
  
  fill(200);
  textSize(14);
  text("Pressione ESPAÇO para reiniciar", CONFIG.LARGURA / 2, CONFIG.ALTURA / 2 + 80);
}
