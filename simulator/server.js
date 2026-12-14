// ============================================================
// DATA FLOW INVENTORY — Servidor Simulador (Offline)
// ============================================================
// Descrição:
// Servidor Express + Socket.IO que SIMULA a máquina de estados
// do Arduino para testes offline, sem hardware nem broker MQTT.
//
// IMPORTANTE: este simulador emite os MESMOS eventos Socket.IO
// que o servidor real (../server/server.js), permitindo usar o
// front-end unificado (../frontend) sem nenhuma modificação.
//
// Modo de operação: SIMULADO
// Para modo REAL (com hardware + MQTT), usar ../server/server.js
// ============================================================

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = parseInt(process.env.PORT, 10) || 3000;

// ============================================================
// CONFIGURAÇÃO DA SIMULAÇÃO
// ============================================================
const DELAY_VERIFICACAO = 300;   // ms — delay simulado da verificação
const DELAY_ACIONAMENTO = 200;   // ms — delay simulado do acionamento
const DELAY_ENTREGA     = 1500;  // ms — delay simulado da entrega
// Peças de cada tipo (igual ao firmware: 15). ESTOQUE_INICIAL permite subir o
// simulador com menos peças (ex.: os testes E2E de "sem_estoque" usam 1).
const ESTOQUE_INICIAL = Number.isInteger(parseInt(process.env.ESTOQUE_INICIAL, 10))
  && parseInt(process.env.ESTOQUE_INICIAL, 10) >= 0
  ? parseInt(process.env.ESTOQUE_INICIAL, 10)
  : 15;

// Intervalo mínimo (ms) entre comandos de um mesmo cliente (anti-flood).
// Mesmo comportamento do servidor real (../server/server.js).
const COMANDO_INTERVALO_MS = parseInt(process.env.COMANDO_INTERVALO_MS, 10) || 500;

// Queda de energia dos periféricos (mesma regra do firmware, ENERGIA_FALHA_MS): os 6
// sensores passam a ler "ocupado" e, depois deste tempo, o sistema vai para ERRO
// (sem_energia). Só para testes: com SIMULAR_FALHAS=true o dashboard pode disparar a queda
// pelos eventos simular_falta_energia e simular_energia_volta (os testes E2E usam isso).
// simular_falta_energia_na_entrega arma a queda para o instante em que a próxima entrega
// começa, no próprio simulador: o teste não depende do tempo de resposta do navegador.
const ENERGIA_FALHA_MS = 500;
const SIMULAR_FALHAS = process.env.SIMULAR_FALHAS === 'true';

// Timeout de entrega (marco M2 do firmware, ERR_TIMEOUT): a peça não chega à junção no prazo
// e o sistema vai para ERRO (timeout) sem debitar o estoque. Só para testes: com
// SIMULAR_FALHAS=true, o evento simular_timeout_na_entrega faz a próxima entrega não ser
// confirmada; o erro sai TIMEOUT_ENTREGA_MS depois de a esteira ligar.
const TIMEOUT_ENTREGA_MS = 1000;

// ============================================================
// ESTADO SIMULADO (espelha a FSM do Arduino)
// Os nomes de estado são idênticos aos publicados via MQTT
// pelo firmware real, para compatibilidade com o dashboard.
// ============================================================
let sim = {
  estado:          'AGUARDANDO_PEDIDO',
  pecaSolicitada:  0,   // 0 = nenhuma, 1 = A, 2 = B, 3 = C
  uptime:          0,
  estoque:         { pecaA: ESTOQUE_INICIAL, pecaB: ESTOQUE_INICIAL, pecaC: ESTOQUE_INICIAL },
  esteiras:        { principal: true, secA: false, secB: false, secC: false },
  sensores:        { topo: { A: 1, B: 1, C: 1 }, juncao: { J1: 0, J2: 0, J3: 0 } },
  eventos:         [],
  timerEntrega:    null,
  semEnergia:      false,
  timerEnergia:    null,
  entregaSuspensa: null,   // peça cuja entrega foi suspensa pela queda de energia
  quedaNaEntrega:  false,  // teste: derruba a energia quando a próxima entrega começar
  timeoutNaEntrega: false, // teste: a próxima entrega não chega à junção (ERRO timeout)
};

const PECAS = ['A', 'B', 'C'];

// ============================================================
// INTEGRAÇÃO MQTT (OPCIONAL — modo Beckhoff CX9240)
// ============================================================
// Ativa com: MQTT_PUBLISH=true npm start  (ou npm run start:mqtt)
//
// Quando ativo, o simulador publica o estoque em:
//   tópico : MQTT_TOPIC_ESTOQUE   (padrão: dataflow/estoque)
//   payload: {"type":"estoque","pecaA":N,"pecaB":N,"pecaC":N}
//   QoS    : 1 | retained: true
//
// Contrato validado cruzadamente com o agente do Beckhoff CX9240.
// Ver: docs/ARCHITECTURE.md §6.1 "Beckhoff CX9240"
// ============================================================
const MQTT_PUBLISH    = process.env.MQTT_PUBLISH === 'true';
const MQTT_BROKER_URL = process.env.MQTT_BROKER_URL || 'mqtt://127.0.0.1';
const MQTT_PORT       = parseInt(process.env.MQTT_PORT, 10) || 1883;
const MQTT_USER       = process.env.MQTT_USER || '';
const MQTT_PASS       = process.env.MQTT_PASS || '';
const MQTT_TOPIC_ESTOQUE = process.env.MQTT_TOPIC_ESTOQUE || 'dataflow/estoque';

let mqttClient = null;

if (MQTT_PUBLISH) {
  const mqtt = require('mqtt');
  const mqttOpts = {
    port:     MQTT_PORT,
    clientId: `sim-beckhoff-${Math.random().toString(16).slice(2, 8)}`,
    clean:    true,
    ...(MQTT_USER && { username: MQTT_USER, password: MQTT_PASS }),
  };

  mqttClient = mqtt.connect(MQTT_BROKER_URL, mqttOpts);

  mqttClient.on('connect', () => {
    console.log(`[SIM/MQTT] Conectado ao broker ${MQTT_BROKER_URL} (modo Beckhoff)`);
    // Publica o estoque atual imediatamente (retained) para sincronizar
    // o CX9240 mesmo que não haja entrega pendente no momento da conexão.
    publicarEstoqueMqtt();
  });

  mqttClient.on('error', (err) => {
    console.error('[SIM/MQTT] Erro de conexão:', err.message);
  });

  mqttClient.on('offline', () => {
    console.warn('[SIM/MQTT] Broker offline — tentando reconectar...');
  });
}

/**
 * Publica o estoque atual no broker MQTT (retained, QoS 1).
 * Só executa se MQTT_PUBLISH=true e o cliente estiver conectado.
 * Payload: {"type":"estoque","pecaA":N,"pecaB":N,"pecaC":N}
 */
function publicarEstoqueMqtt() {
  if (!mqttClient || !mqttClient.connected) return;
  const payload = JSON.stringify({ type: 'estoque', ...sim.estoque });
  mqttClient.publish(MQTT_TOPIC_ESTOQUE, payload, { qos: 1, retain: true }, (err) => {
    if (err) {
      console.error('[SIM/MQTT] Falha ao publicar estoque:', err.message);
    } else {
      console.log(`[SIM/MQTT] Estoque publicado → ${MQTT_TOPIC_ESTOQUE}: ${payload}`);
    }
  });
}

// ============================================================
// SERVE O FRONT-END UNIFICADO (../frontend)
// ============================================================
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// ============================================================
// FUNÇÕES DE EMISSÃO (mesmo formato do servidor real)
// ============================================================

function emitirStatus() {
  io.emit('status', {
    estado: sim.estado,
    pecaSolicitada: sim.pecaSolicitada,
    uptime: sim.uptime,
  });
}

function emitirEstoque() {
  io.emit('estoque', { ...sim.estoque });
  publicarEstoqueMqtt(); // modo Beckhoff: retained, QoS 1 (no-op se MQTT_PUBLISH=false)
}

function emitirEsteiras() {
  io.emit('esteiras', { ...sim.esteiras });
}

function emitirSensores() {
  io.emit('sensores', {
    topo: { ...sim.sensores.topo },
    juncao: { ...sim.sensores.juncao },
  });
}

function emitirEvento(evento, peca, extra = {}) {
  const evt = { evento, peca, ...extra };
  sim.eventos.unshift(evt);
  if (sim.eventos.length > 50) sim.eventos = sim.eventos.slice(0, 50);
  io.emit('evento', evt);
}

function estadoInicial() {
  return {
    status:   { estado: sim.estado, pecaSolicitada: sim.pecaSolicitada, uptime: sim.uptime },
    estoque:  { ...sim.estoque },
    sensores: { topo: { ...sim.sensores.topo }, juncao: { ...sim.sensores.juncao } },
    esteiras: { ...sim.esteiras },
    eventos:  sim.eventos.slice(0, 10),
    gateway:  { status: 'online', type: 'gateway' }, // simulado sempre online
  };
}

// ============================================================
// LÓGICA DA MÁQUINA DE ESTADOS SIMULADA
// ============================================================

/**
 * Processa um pedido de peça.
 * Retorna null se aceito, ou uma string com o motivo da recusa — assim o
 * chamador consegue devolver "comando_erro" ao cliente (mesmo contrato do
 * servidor real), em vez de ignorar silenciosamente.
 */
function solicitarPeca(peca) {
  const idx = PECAS.indexOf(peca);
  if (idx === -1) {
    console.warn(`[SIM] Peça inválida recebida: ${peca}`);
    return `Peça inválida: ${peca}`;
  }

  if (sim.estado !== 'AGUARDANDO_PEDIDO') {
    console.log(`[SIM] Ignorado — sistema não está aguardando (estado: ${sim.estado})`);
    return `Sistema ocupado (estado: ${sim.estado})`;
  }

  console.log(`[SIM] Pedido recebido: Peça ${peca}`);
  sim.pecaSolicitada = idx + 1;
  sim.estado = 'VERIFICANDO_ESTOQUE';
  emitirStatus();

  setTimeout(() => verificarEstoque(peca), DELAY_VERIFICACAO);
  return null;   // aceito
}

function verificarEstoque(peca) {
  const temSensor = sim.sensores.topo[peca] === 1;
  const temEstoque = sim.estoque['peca' + peca] > 0;

  if (temSensor && temEstoque) {
    console.log(`[SIM] Estoque OK — Peça ${peca} detectada`);
    emitirEvento('pedido', peca);   // registra o pedido somente após validar estoque
    sim.estado = 'ACIONANDO_ESTEIRA';
    emitirStatus();
    setTimeout(() => acionarEsteira(peca), DELAY_ACIONAMENTO);
  } else {
    console.log(`[SIM] ERRO — Sem estoque ou peça não detectada (${peca})`);
    sim.estado = 'ERRO';
    emitirStatus();
    emitirEvento('erro', peca, { tipo: 'sem_estoque' });
  }
}

function acionarEsteira(peca) {
  console.log(`[SIM] Acionando esteira secundária ${peca}`);
  sim.esteiras['sec' + peca] = true;
  sim.estado = 'ENTREGANDO_PECA';
  emitirStatus();
  emitirEsteiras();

  if (sim.timeoutNaEntrega) {
    sim.timeoutNaEntrega = false;
    sim.timerEntrega = setTimeout(() => timeoutEntrega(peca), TIMEOUT_ENTREGA_MS);
  } else {
    sim.timerEntrega = setTimeout(() => confirmarEntrega(peca), DELAY_ENTREGA);
  }
  if (sim.quedaNaEntrega) {
    sim.quedaNaEntrega = false;
    faltaDeEnergia();
  }
}

function confirmarEntrega(peca) {
  console.log(`[SIM] Peça ${peca} entregue com sucesso`);

  // Desliga a esteira e decrementa estoque
  sim.esteiras['sec' + peca] = false;
  sim.estoque['peca' + peca]--;

  // Pulso no sensor de junção (simula detecção da peça)
  const juncao = 'J' + (PECAS.indexOf(peca) + 1);
  sim.sensores.juncao[juncao] = 1;
  emitirSensores();
  setTimeout(() => {
    sim.sensores.juncao[juncao] = 0;
    emitirSensores();
  }, 500);

  // Se o estoque zerou, o sensor de topo deixa de detectar peça
  if (sim.estoque['peca' + peca] === 0) {
    sim.sensores.topo[peca] = 0;
  }

  sim.estado = 'AGUARDANDO_PEDIDO';
  sim.pecaSolicitada = 0;
  sim.timerEntrega = null;

  emitirStatus();
  emitirEstoque();
  emitirEsteiras();
  emitirEvento('entrega', peca);

  console.log(`[SIM] Estoque: A=${sim.estoque.pecaA} B=${sim.estoque.pecaB} C=${sim.estoque.pecaC}`);
}

// A peça não passou pela junção no prazo: ERRO timeout, esteiras paradas e estoque intacto.
function timeoutEntrega(peca) {
  console.log(`[SIM] ERRO — Timeout de entrega (${peca})`);
  sim.timerEntrega = null;
  sim.esteiras.secA = sim.esteiras.secB = sim.esteiras.secC = false;
  sim.estado = 'ERRO';
  emitirEvento('erro', peca, { tipo: 'timeout' });
  emitirStatus();
  emitirEsteiras();
}

// Fonte dos periféricos desligada: os 6 sensores ocupados; ERRO depois de ENERGIA_FALHA_MS.
function faltaDeEnergia() {
  if (sim.semEnergia) return;
  console.log('[SIM] Queda de energia dos periféricos (6 sensores ocupados)');
  sim.semEnergia = true;
  // Como no firmware: a confirmação da entrega em curso fica suspensa na hora, para a
  // queda não debitar o estoque antes de virar ERRO (SUSPEITA_ENERGIA_MS).
  if (sim.timerEntrega) {
    clearTimeout(sim.timerEntrega);
    sim.timerEntrega = null;
    sim.entregaSuspensa = PECAS[sim.pecaSolicitada - 1];
  }
  for (const p of PECAS) sim.sensores.topo[p] = 1;
  for (const j of ['J1', 'J2', 'J3']) sim.sensores.juncao[j] = 1;
  emitirSensores();
  agendarErroSemEnergia();
}

function agendarErroSemEnergia() {
  clearTimeout(sim.timerEnergia);
  sim.timerEnergia = setTimeout(() => {
    sim.timerEnergia = null;
    if (!sim.semEnergia || sim.estado === 'ERRO') return;
    sim.entregaSuspensa = null;             // a entrega suspensa não é concluída
    const peca = PECAS[sim.pecaSolicitada - 1];
    sim.esteiras.secA = sim.esteiras.secB = sim.esteiras.secC = false;
    sim.estado = 'ERRO';
    emitirEvento('erro', peca, { tipo: 'sem_energia' });
    emitirStatus();
    emitirEsteiras();
  }, ENERGIA_FALHA_MS);
}

// Fonte religada: junções livres; topo ocupado onde ainda há estoque.
function energiaVolta() {
  sim.quedaNaEntrega = false;               // desarma uma queda pendente (limpeza dos testes)
  if (!sim.semEnergia) return;
  console.log('[SIM] Energia dos periféricos restabelecida');
  sim.semEnergia = false;
  clearTimeout(sim.timerEnergia);
  sim.timerEnergia = null;
  for (const p of PECAS) sim.sensores.topo[p] = sim.estoque['peca' + p] > 0 ? 1 : 0;
  for (const j of ['J1', 'J2', 'J3']) sim.sensores.juncao[j] = 0;
  emitirSensores();
  // Energia de volta antes do ERRO: a entrega suspensa segue.
  if (sim.entregaSuspensa && sim.estado === 'ENTREGANDO_PECA') {
    const peca = sim.entregaSuspensa;
    sim.timerEntrega = setTimeout(() => confirmarEntrega(peca), DELAY_ENTREGA);
  }
  sim.entregaSuspensa = null;
}

function resetSistema() {
  console.log('[SIM] Sistema resetado');

  if (sim.timerEntrega) {
    clearTimeout(sim.timerEntrega);
    sim.timerEntrega = null;
  }

  sim.esteiras.secA = false;
  sim.esteiras.secB = false;
  sim.esteiras.secC = false;
  sim.estado = 'AGUARDANDO_PEDIDO';
  sim.pecaSolicitada = 0;

  emitirStatus();
  emitirEsteiras();
  // Energia ainda fora: detecta de novo, como o firmware.
  if (sim.semEnergia) agendarErroSemEnergia();
  console.log('[SIM] Aguardando pedido...');
}

// ============================================================
// SOCKET.IO — mesmos eventos do servidor real
// ============================================================
io.on('connection', (socket) => {
  console.log(`[SIM] Cliente conectado: ${socket.id}`);

  // Envia estado inicial (mesmo formato do servidor real)
  socket.emit('estado_inicial', estadoInicial());
  socket.emit('gateway', { status: 'online', type: 'gateway' });

  // Rate limit por cliente (mesmo contrato do servidor real)
  socket.data.ultimoComandoMs = 0;

  function podeEnviarComando(acao) {
    const agora = Date.now();
    if (agora - socket.data.ultimoComandoMs < COMANDO_INTERVALO_MS) {
      socket.emit('comando_erro', {
        erro: `Muitos comandos — aguarde ${COMANDO_INTERVALO_MS}ms entre envios`,
        acao,
      });
      console.warn(`[SIM] Rate limit: ${acao} rejeitado (${socket.id})`);
      return false;
    }
    socket.data.ultimoComandoMs = agora;
    return true;
  }

  socket.on('solicitar_peca', (data) => {
    // Validação de entrada — espelha o servidor real
    const peca = data && typeof data.peca === 'string' ? data.peca.toUpperCase() : null;
    if (!PECAS.includes(peca)) {
      socket.emit('comando_erro', { erro: `Peça inválida: ${data?.peca}`, acao: 'solicitar_peca' });
      console.warn(`[SIM] Peça inválida recebida de ${socket.id}:`, data?.peca);
      return;
    }
    if (!podeEnviarComando('solicitar_peca')) return;

    const recusa = solicitarPeca(peca);
    if (recusa) {
      // Antes o pedido era descartado em silêncio; agora o dashboard sabe o motivo
      socket.emit('comando_erro', { erro: recusa, acao: 'solicitar_peca' });
      return;
    }
    io.emit('comando', { acao: 'solicitar_peca', peca });
  });

  socket.on('reset_sistema', () => {
    if (!podeEnviarComando('reset')) return;
    io.emit('comando', { acao: 'reset' });
    resetSistema();
  });

  if (SIMULAR_FALHAS) {
    socket.on('simular_falta_energia', faltaDeEnergia);
    socket.on('simular_energia_volta', energiaVolta);
    socket.on('simular_falta_energia_na_entrega', () => { sim.quedaNaEntrega = true; });
    socket.on('simular_timeout_na_entrega', () => { sim.timeoutNaEntrega = true; });
  }

  socket.on('disconnect', () => {
    console.log(`[SIM] Cliente desconectado: ${socket.id}`);
  });
});

// ============================================================
// TIMER DE UPTIME (emite status a cada 5s, como o firmware real)
// ============================================================
setInterval(() => {
  sim.uptime++;
  if (sim.uptime % 5 === 0) emitirStatus();
}, 1000);

// ============================================================
// INICIAR SERVIDOR
// ============================================================
server.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════════════╗');
  console.log('  ║  Data Flow Inventory — Simulador                 ║');
  console.log(`  ║  Rodando em: http://localhost:${PORT}               ║`);
  if (MQTT_PUBLISH) {
    console.log('  ║  Modo: SIMULADO + MQTT (integração Beckhoff)     ║');
    console.log(`  ║  Broker: ${(MQTT_BROKER_URL + ':' + MQTT_PORT).padEnd(40)}║`);
    console.log(`  ║  Tópico: ${MQTT_TOPIC_ESTOQUE.padEnd(40)}║`);
  } else {
    console.log('  ║  Modo: SIMULADO (sem hardware, sem MQTT)         ║');
  }
  console.log('  ║  Front-end: ../frontend (unificado)              ║');
  console.log('  ╚══════════════════════════════════════════════════╝');
  console.log('');
  console.log('[SIM] Sistema iniciado. Aguardando pedido...');
});