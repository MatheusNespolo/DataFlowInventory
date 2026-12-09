<div align="center">

<img src="img/dataflow-inventory-logo.svg" width="1865" height="500" alt="Logo">

**Centro de Distribuição Automatizado — Protótipo IoT em Escala Reduzida**

Do clique no navegador à esteira em movimento: pedido pelo dashboard, MQTT, ESP32 e Arduino, com estoque, sensores e métricas em tempo real.

**Firmware C++ (Arduino Uno e ESP32) · MQTT/IoT · Dashboard em tempo real com vista 3D · Testável sem hardware**

### [🌐 Conheça o projeto pela página de apresentação →](https://matheusnespolo.github.io/dataflow-inventory-site/)

Uma visão geral visual, com a bancada em 3D e o caminho de um pedido contado pela rolagem. Código da página em [`dataflow-inventory-site`](https://github.com/MatheusNespolo/dataflow-inventory-site).

![Arduino](https://img.shields.io/badge/Arduino-Uno-00979D?logo=arduino&logoColor=white)
![ESP32](https://img.shields.io/badge/ESP32-DevModule-000000?logo=espressif&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-v22+-339933?logo=node.js&logoColor=white)
![MQTT](https://img.shields.io/badge/MQTT-Mosquitto%20%7C%20HiveMQ-660066?logo=mosquitto&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
[![CI](https://github.com/MatheusNespolo/DataFlowInventory/actions/workflows/lint-and-security.yaml/badge.svg)](https://github.com/MatheusNespolo/DataFlowInventory/actions/workflows/lint-and-security.yaml)
[![Licença MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-green)](LICENSE)
![SENAI](https://img.shields.io/badge/SENAI-S%C3%A3o%20Caetano%20do%20Sul-blue)

---
<img src="img/DataFlowInventory.png" width="1865" height="884" alt="DataFlowInventory">
<br>

SENAI São Caetano do Sul — Boa Vista<br>
Engenharia de Controle e Automação

</div>

## Escolha seu caminho

| Quero... | Vá para | Precisa de hardware? |
|----------|---------|----------------------|
| 🌐 Conhecer o projeto em poucos minutos | [Página de apresentação](https://matheusnespolo.github.io/dataflow-inventory-site/) | Não |
| ⚡ Ver funcionando em 30 segundos | [Quick Start — Simulador](#-quick-start--simulador) | Não |
| 🔧 Montar a bancada completa | [Materiais](#materiais), [Como Rodar](#como-rodar) e o [Guia de implantação](docs/DEPLOYMENT.md) | Sim |
| 📈 Ver métricas e dashboards de performance | [Observabilidade](observability/README.md) | Não exige a bancada (precisa de Docker e do servidor Node; sem a bancada, parte dos painéis fica vazia) |
| 🤝 Contribuir | [Contribuindo](#contribuindo) e o [Guia de Contribuição](CONTRIBUTING.md) | Não |

## Por que este projeto é interessante

| Tema | O que você encontra | Onde está detalhado |
|------|---------------------|---------------------|
| 🧠 **C++ embarcado** | Máquina de estados finita (5 estados) no Arduino Uno, protocolo serial em JSON e gateway ESP32 com LWT e reconexão Wi-Fi não bloqueante | [Funcionamento](#funcionamento) · [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) |
| 🏭 **Automação e intralogística** | 4 esteiras, 6 sensores infravermelhos, roda separadora com motor de passo, controle de estoque e supervisão da entrega por marcos | [Visão Geral](#visão-geral) · [Funcionamento](#funcionamento) |
| 📡 **IoT e MQTT** | Mosquitto local ou HiveMQ Cloud, tópicos `dataflow/*`, mensagens retained e LWT | [Tópicos MQTT](#tópicos-mqtt) |
| ⏱️ **Tempo real** | Servidor Node.js com Socket.IO, dashboard responsivo e vista 3D da bancada | [Destaques Técnicos](#destaques-técnicos) |
| 📈 **Observabilidade** | Prometheus + Grafana com 17 métricas `dfi_*` e três dashboards | [`observability/README.md`](observability/README.md) |
| ✅ **Qualidade** | Testes da lógica do firmware em g++, testes unitários do frontend, testes E2E com Playwright e CI que compila os sketches | [Estrutura do Repositório](#estrutura-do-repositório) |

> **Estado da bancada:** o que já foi validado e o que falta fica em um só lugar, os [resultados de bancada](docs/testes/resultados.md) (estado atual, registro por teste e diário). O planejamento da semana está nos [roteiros](docs/testes/roteiros/), e o andamento de cada frente no [GitHub Project](https://github.com/users/MatheusNespolo/projects/3).

## Sumário

- [Escolha seu caminho](#escolha-seu-caminho)
- [Por que este projeto é interessante](#por-que-este-projeto-é-interessante)
- [Sobre](#sobre)
- [Quick Start — Simulador](#-quick-start--simulador)
- [Visão Geral](#visão-geral)
- [Destaques Técnicos](#destaques-técnicos)
- [Arquitetura](#arquitetura)
- [Estrutura do Repositório](#estrutura-do-repositório)
- [Funcionamento](#funcionamento)
- [Diagrama Elétrico](#diagrama-elétrico)
- [Materiais](#materiais)
- [Como Rodar](#como-rodar)
- [Resultados e conclusão](#resultados-e-conclusão)
- [Próximos Passos](#próximos-passos)
- [Equipe](#equipe)
- [Contribuindo](#contribuindo)
- [Licença](#licença)
- [Referências](#referências)

---

## Sobre

O **Data Flow Inventory** é um protótipo funcional que simula um centro de distribuição automatizado em escala reduzida, controlado por microcontroladores e monitorado remotamente via dashboard web em tempo real.

O projeto se insere no setor de **Automação Industrial da Logística**, com foco em:
- 📦 Intralogística e centros de distribuição
- 🛒 E-commerce e gestão de estoque
- 🔄 Sistemas de recebimento automático

> 📄 Para o trabalho completo, consulte o artigo [`docs/artigo/Artigo_TCC_Data_Flow_Inventory.docx`](docs/artigo/Artigo_TCC_Data_Flow_Inventory.docx).

## ⚡ Quick Start — Simulador

Experimente o dashboard em **menos de 30 segundos**, sem nenhum hardware:

```bash
git clone https://github.com/MatheusNespolo/DataFlowInventory.git
cd DataFlowInventory/simulator
npm install && npm start
```

Abra [http://localhost:3000](http://localhost:3000) — pronto! O simulador reproduz o ciclo completo (pedido → verificação de estoque → acionamento da esteira → entrega) emitindo os **mesmos eventos Socket.IO** que o servidor real, então o frontend funciona sem nenhuma alteração.

> 💡 Para o modo completo com hardware (Arduino + ESP32 + MQTT), veja a seção [Como Rodar](#como-rodar) abaixo.

## Visão Geral

O sistema é composto por:

| Componente | Função |
|------------|--------|
| 🏗️ **4 esteiras transportadoras** | 1 principal (liga direto na fonte) + 3 secundárias com driver IRF520 |
| 🔍 **6 sensores infravermelhos** | TCRT5000 — 3 no topo + 3 nas junções |
| 🎡 **Roda giratória (separador)** | 3 compartimentos para separação de peças; motor de passo 28BYJ-48 + driver ULN2003 |
| 🎛️ **Arduino Uno** | Controlador principal (FSM de 5 estados) |
| 📡 **ESP32** | Gateway MQTT (bridge Serial ↔ Wi-Fi) |
| 🖥️ **Dashboard web** | HTML/CSS/JS + Socket.IO em tempo real |
| ⚙️ **Servidor Node.js** | Ponte entre MQTT e WebSocket |
| ☁️ **Broker MQTT** | Mosquitto local (validado em bancada) / HiveMQ Cloud (TLS/8883, E2E remoto validado em 19/09/2026) |

> A roda giratória está integrada ao firmware v3.0 (pinos 5 a 8, sem bloquear o `loop()`): ela se prepara sozinha no compartimento da peça pedida assim que a checagem prévia aprova o pedido e fica nele até o pedido seguinte. Também aceita o comando de bancada `CMD:SEP:A|B|C|0` pela USB. O estado da validação fica nos [resultados de bancada](docs/testes/resultados.md).

### Protótipo montado

<div align="center">
<img src="img/prototipo/prototipo-montado-frente.jpg" width="49%" alt="Protótipo montado na base: três esteiras secundárias, esteira principal e roda separadora, com a fiação sob o tampo">
<img src="img/prototipo/prototipo-montado-superior.jpg" width="49%" alt="Protótipo visto de cima: esteiras A, B e C, esteira principal e roda separadora de três compartimentos">
</div>

As três esteiras secundárias (A, B e C) alimentam a esteira principal, que leva o produto até a roda separadora de três compartimentos. Fotos de 10/11/2026; vídeo de um teste de bancada com o dashboard na [release de mídia](https://github.com/MatheusNespolo/DataFlowInventory/releases/tag/midia-conic-2026).

## Destaques Técnicos

| Capacidade | Detalhe |
|------------|---------|
| 🏭 **Indicadores IEC-60073** | Painel anunciador com LEDs de status: verde (ok) / amarelo (atenção) / vermelho (fault), seguindo a norma de cores para sinais industriais. |
| 🔮 **Diagrama 3D** | Visualização panorâmica da bancada com three.js e depth CSS, com parallax controller — SVG estático como fallback. O cilindro do separador gira até a peça pedida, na velocidade da roda real (posição estimada a partir do `status`). |
| 🎨 **Tipografia IBM Plex** | Sans (UI) e Mono (readouts de estado), reforçando a identidade visual industrial. |
| 📊 **Alertas de estoque graduados** | Aviso (=3 peças), alerta (=2), crítico (≤1) — com badges, cores e anunciador luminoso dedicados. |
| 🔐 **Segurança** | Helmet + CSP, CORS restrito por `ALLOWED_ORIGIN`, rate limit por socket (`COMANDO_INTERVALO_MS`), validação de entrada de comandos. |
| 📡 **LWT e Health Check** | Last Will and Testament para monitoramento de presença; endpoint `/api/status` retorna HTTP 503 quando o broker está indisponível. |
| 🔄 **Resiliência** | Reconexão Wi-Fi não-bloqueante, shutdown gracioso (SIGINT/SIGTERM), estoque e gateway como retained. |
| 📱 **Responsivo** | Layout adaptável testado em 1920×1080, 1366×768 e ≤720px. |
| 🗺️ **Hash routing** | Vistas `#/` (painel principal), `#/status` (histórico/equipamentos) e `#/arquitetura` (arquitetura 3D navegável com o status de cada conexão) com navegação por hash. |
| 🖥️ **Simulador offline** | FSM completa em JavaScript emitindo os mesmos eventos Socket.IO do servidor real — teste sem hardware. |

<div align="center">
<img src="img/DataFlowInventoryConcept.jpeg" width="200" height="200" alt="Concept">
</div>

## Arquitetura

<img src="img/ArquiteturaDataFlowInventory.png" width="1865" height="884" alt="ArquiteturaDataFlowInventory">
<br>

### Modo Simulador (sem hardware)

Para testar o dashboard sem nenhum componente físico conectado, o projeto inclui um simulador (`simulator/`) que reproduz o ciclo da máquina de estados em JavaScript — pedido → verificação de estoque → acionamento da esteira → entrega — emitindo os **mesmos eventos Socket.IO** que o servidor real (`server/`), servindo o `frontend/` sem nenhuma alteração.


Diferente do modo real, os tempos de verificação/acionamento/entrega são temporizadores fixos (não dependem de sensores físicos) e não há MQTT nem broker envolvidos. Cobre o fluxo de sucesso e a rejeição por falta de estoque; cenários de timeout do firmware real ainda não são simulados, rejeição por estoque zero e FSM ocupada já são cobertos.

> 🖥️ Detalhes de implementação em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#5-modos-de-operação).

```
┌──────────────┐   Serial   ┌──────────┐   MQTT    ┌────────────────┐   WebSocket  ┌─────────────┐
│ Arduino Uno  │ ────────── │  ESP32   │ ────────  │ Broker MQTT    │ ──────────── │  Dashboard  │
│  (FSM + I/O) │ ←────────  │(Gateway) │           │ Mosquitto/     │              │  (Frontend) │
│              │            │          │           │ HiveMQ Cloud   │              │             │
└──────────────┘            └──────────┘           └───────┬────────┘              └─────────────┘
                                                           │ MQTT                       ↑
                                                           │                            │
                                                   ┌───────┴────────┐                   │
                                                   │ Node.js Server │ ──────────────────┘
                                                   │ (Express+WS)   │
                                                   └────────────────┘
```

**Fluxo de dados:**

- **Publicação** (Arduino → Dashboard):
  `Arduino detecta evento → Serial.print(JSON) → ESP32 → MQTT Broker → Node.js → Socket.IO → Dashboard`
- **Controle Remoto** (Dashboard → Arduino):
  `Botão clicado → Socket.IO → Node.js → MQTT Broker → ESP32 → Serial → Arduino executa comando`

## Estrutura do Repositório

```
DataFlowInventory/
├── arduino/
│   └── data_flow_inventory/
│       ├── data_flow_inventory.ino        # Sketch do Arduino (setup/loop)
│       ├── config.h                       # Pinos, prazos por esteira e constantes
│       └── src/
│           ├── logica/                    # FSM, supervisor de entrega, protocolo, filtro, telas, display e plano do separador (testável em g++)
│           └── hw/                        # Motores, sensores, display OLED, separador, comunicação e diagnóstico
│
├── esp32/
│   ├── gateway_mqtt/
│   │   ├── gateway_mqtt.ino               # Código ESP32 (Serial ↔ MQTT)
│   │   └── secrets.h.example              # Modelo das credenciais (secrets.h não versionado)
│   └── test_mqtt_cloud/                   # Sketch de teste de conexão com o HiveMQ Cloud
│
├── server/
│   ├── package.json                       # Dependências Node.js
│   ├── server.js                          # Express + Socket.IO + MQTT
│   ├── metrics.js                         # Métricas Prometheus (GET /metrics)
│   ├── metrics-correlacao.js              # Correlação comando → confirmação
│   └── .env                               # Configurações (não versionado)
│
├── simulator/
│   ├── package.json                       # Dependências Node.js
│   └── server.js                          # Simulador offline (FSM em JS, mesmo frontend/)
│
├── frontend/
│   ├── index.html                         # Dashboard principal
│   ├── css/
│   │   └── style.css                      # Estilos (dark theme)
│   ├── js/
│   │   ├── app.js                         # Lógica WebSocket + UI
│   │   ├── separador.js                   # Posição estimada da roda do separador no diagrama
│   │   └── arquitetura-*.js, *3d.js       # Vista de arquitetura e ambiente 3D
│   └── vendor/                            # three.js e controles (terceiros)
│
├── observability/                         # Provisionamento do Prometheus e do Grafana
├── docker-compose.yml                     # Stack de observabilidade (Prometheus + Grafana)
├── scripts/                               # setup, validate-env, precommit-checks, observability-smoke
├── .github/workflows/                     # CI (lint, segurança, testes, compilação dos sketches)
│
├── test/
│   ├── esteira_peca_a/                    # Códigos de teste incrementais (1 esteira)
│   ├── esteira_peca_b/                    # Teste 5: duas esteiras (A+B) com FSM completa
│   ├── mqtt_probe/                        # Sonda MQTT (escuta dataflow/# com timestamp)
│   ├── server_metrics/                    # Testes das métricas e da infra de observabilidade (sem Docker)
│   ├── firmware_uno/                      # Testes da lógica do Uno (g++ + Makefile, tempo simulado)
│   ├── frontend/                          # Testes unitários do frontend (node --test)
│   └── frontend_smoke/                    # Testes E2E com Playwright (portas 3100–3102)
│
├── docs/
│   ├── README.md                          # Mapa: onde registrar o quê (e o que não copiar)
│   ├── GLOSSARIO.md                       # Termos do projeto (FSM, LWT, retained, QoS, PWM…)
│   ├── ARCHITECTURE.md                    # Referência técnica única (arquitetura, tópicos, mensagens, observabilidade)
│   ├── DEPLOYMENT.md                      # Implantação do zero
│   ├── CI-CD.md, CHANGELOG.md             # Pipelines e histórico de mudanças
│   ├── INTEGRATION_GUIDE.md               # Integração Beckhoff CX9240
│   ├── broker_local_mosquitto.md          # Teste local com Mosquitto (sem nuvem)
│   ├── FRONTEND.md                        # Guia do dashboard e da estrutura do frontend
│   ├── DIVULGACAO.md                      # Material de divulgação do projeto
│   ├── cards_comments/                    # Comentários dos cards de planejamento
│   ├── grafana/                           # Dashboards versionados
│   ├── artigo/
│   │   ├── Artigo_TCC_Data_Flow_Inventory.docx  # Artigo final (versão do repositório)
│   │   └── Projeto de pesquisa - Final.docx   # Projeto de pesquisa (histórico)
│   ├── fluxogramas/                       # Diagramas (FSM, ciclo do pedido, elétrico)
│   └── testes/
│       ├── plano_de_testes.md             # Como testar: tabela de testes e procedimentos (Serial → E2E)
│       ├── resultados.md                  # Estado da bancada, registro de resultados e diário (fonte única)
│       ├── roteiros/                      # Roteiros semanais de execução dos testes
│       └── validacoes/                    # Checklists e automação de validação de infra
│           ├── README.md                  # Guia dos artefatos de validação
│           ├── checklist_pre_teste_rede_infra.md
│           └── validar_infra.ps1          # Script PowerShell de validação (broker/firewall/portas)
│
├── start_services.bat                     # Sobe broker + probe + server em sequência
├── .gitignore
└── README.md
```

## Funcionamento

### Máquina de Estados (Arduino)

O Arduino opera com **5 estados**:

| # | Estado | Descrição |
|---|--------|-----------|
| 1 | **AGUARDANDO_PEDIDO** | Sistema em repouso, aguarda comandos remotos (botões físicos desabilitados) |
| 2 | **VERIFICANDO_ESTOQUE** | Checagem prévia sem ligar o motor: estoque, peça no topo e junção livre |
| 3 | **ACIONANDO_ESTEIRA** | Liga o motor da esteira escolhida: kick-start em PWM 255 por **kickMs** e depois o PWM de regime da própria esteira, calibrados em bancada (valores atuais em `PARAM_ESTEIRA_A/B/C`, no `config.h`). O separador parte para o compartimento da peça neste momento |
| 4 | **ENTREGANDO_PECA** | Supervisão por marcos: topo livre em 3 s, junção em 12,5 s (débito na confirmação) e 3 s de saída |
| 5 | **ERRO** | Motores desligados; display e dashboard mostram onde falhou (ver `docs/ARCHITECTURE.md` §3); aguarda reset |

> 📊 Diagramas completos (máquina de estados, fluxo operacional e sequência de comunicação) em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#3-máquina-de-estados-arduino).
>
> 📖 Não conhece algum termo (FSM, LWT, retained, QoS, PWM…)? Veja o [glossário](docs/GLOSSARIO.md).
>
> 🧪 Testes de integração da cadeia de comunicação (Serial → Broker → Dashboard) em [`docs/testes/plano_de_testes.md`](docs/testes/plano_de_testes.md); resultados em [`docs/testes/resultados.md`](docs/testes/resultados.md).

### Tópicos MQTT

| Tópico | Direção | Descrição |
|--------|---------|-----------|
| `dataflow/status` | Arduino → Cloud | Estado da FSM e uptime |
| `dataflow/estoque` | Arduino → Cloud | Quantidade de peças |
| `dataflow/eventos` | Arduino → Cloud | Pedidos, entregas, erros |
| `dataflow/sensores` | Arduino → Cloud | Leituras dos sensores IR |
| `dataflow/esteiras` | Arduino → Cloud | Status das esteiras |
| `dataflow/comandos/sub` | Cloud → ESP32 | Comandos do front-end |
| `dataflow/comandos/pub` | ESP32 → Cloud | Confirmação de comandos |

## Diagrama Elétrico

> 📐 **Diagrama elétrico completo do protótipo:**
> - 🖼️ Visualização: [`docs/fluxogramas/Diagrama elétrico.png`](docs/fluxogramas/Diagrama%20el%C3%A9trico.png) (GitHub renderiza a imagem)
> - 📝 Editável: [`docs/fluxogramas/Diagrama elétrico.pptx`](docs/fluxogramas/Diagrama%20el%C3%A9trico.pptx) (PowerPoint — baixe para editar)
> - **Conteúdo:** Esquema unifilar com pinagem completa, alimentação 12V/5V, proteções (fusível, diodos), e integração com Arduino Uno, ESP32, 3× IRF520 e 6× TCRT5000. O display OLED I²C (A4/A5) e o motor de passo 28BYJ-48 do separador (pinos 5–8) ainda não estão desenhados; a pinagem deles está em [Materiais](#materiais)
> - **Publicação:** 23/09/2026 — Gap resolvido ✅

## Materiais

### Configuração Principal (Recomendada)

| Componente | Quantidade | Especificação |
|-----------|-----------|---------------|
| Esteira transportadora | 3 | BR Eletrônica 35cm, motor DC 3–6V |
| Esteira principal (acrílico, 55 cm) | 1 | Motor DC 3–6 V ligado direto na fonte de 5 V, sem driver |
| Esteiras secundárias (MDF, 35 cm, BR Eletrônica) | 3 | A, B e C; motor DC 3–6 V via IRF520 |
| Arduino Uno | 1 | Controlador principal |
| ESP32 Dev Module | 1 | Gateway MQTT |
| Driver IRF520 | 3 | Controle de 1 motor cada |
| Sensor IR TCRT5000 | 6 | Detecção de peças |
| Display OLED 0,96" I2C | 1 | 128x64, controlador SSD1306 (endereço detectado automaticamente: 0x3C ou 0x3D). Substituiu o LCD 16x2 em 27/10/2026 |
| Motor de passo 28BYJ-48 + driver ULN2003 | 1 | Roda separadora (versão de 12 V, fonte de 12 V dedicada, GND comum) |
| Roda separadora impressa em 3D | 1 | 3 compartimentos, no eixo do motor de passo |
| Produtos transportados | 3 tipos (A, B, C) | Comprados prontos |
| Botões | 4 | 3 solicitação + 1 reset (opcionais) |
| Fonte chaveada 5 V / 6 A | 1 | Motores das esteiras |
| Fonte 12 V DC | 1 | Motor de passo da roda separadora (dedicada) |

### Alternativas Técnicas (Viáveis)

> **Nota**: As configurações abaixo foram validadas tecnicamente e podem substituir a configuração principal conforme necessidade de custo ou disponibilidade de componentes.

#### Opção A — Módulos IRF520 ao invés de L298N

| Aspecto | L298N | IRF520 |
|---------|-------|--------|
| **Controle de direção** | Frente e ré (H-bridge) | Apenas um sentido (MOSFET) |
| **Motores por módulo** | 2 | 1 |
| **Quantidade necessária** | 2 | 3 *(1 esteira principal liga direto na fonte, sem driver)* |
| **PWM (velocidade)** | ✅ Sim | ✅ Sim |
| **Corrente máxima** | ~2A por canal | ~5A (com dissipador) |
| **Tensão** | 5–35V | Até 24V |
| **Custo** | Mais alto | Mais baixo |

**⚠️ Atenção**: Os motores das esteiras neste projeto operam em apenas um sentido, portanto a perda de reversão do IRF520 não impacta o funcionamento. É necessário 1 módulo IRF520 por esteira secundária (total de 3). A esteira principal é ligada diretamente na fonte de 5 V e não utiliza driver.

#### Opção B — Arduino Mega ao invés de Uno (com botões físicos)

| Aspecto | Arduino Mega | Arduino Uno |
|---------|-------------|-------------|
| **Pinos digitais** | 54 | 20 (0–13 + A0–A5) |
| **Pinos PWM** | 15 | 6 (3, 5, 6, 9, 10, 11) |
| **Memória Flash** | 256 KB | 32 KB |
| **Memória RAM** | 8 KB | 2 KB |
| **Serial hardware** | 4 portas | 1 porta (pins 0/1) |

**Pinos necessários com Uno (sem botões físicos)**:

| Componente | Pinos | Alocação no Uno |
|-----------|-------|-----------------|
| 3 motores (IRF520) | 3 PWM | 9, 10, 11 |
| 6 sensores TCRT5000 | 6 digitais | A0, A1, A2, A3, 2, 4 |
| Display OLED I2C | 2 (SDA/SCL) | A4 (SDA), A5 (SCL) |
| Serial ESP32 | 2 (RX/TX) | 0 (RX), 1 (TX) |
| Separador (ULN2003 IN1–IN4) | 4 digitais | 5, 6, 7, 8 |
| **Total** | **18** | **Uno tem 20 disponíveis ✅** |

**⚠️ Atenções com Arduino Uno**:
- Pins 0 e 1 são compartilhados com a porta USB de programação. **Desconecte o ESP32 durante upload de código**.
- Memória RAM de 2KB é suficiente para o código atual (usa `StaticJsonDocument` de tamanho fixo), mas deixa menos margem para expansões futuras.
- O uso de botões físicos requer 4 pinos adicionais, o que tornaria o Uno inadequado. Nesta configuração, todo o controle de peças deve ser feito via dashboard web.

#### Resumo das Combinações Possíveis

| Configuração | Controlador | Driver | Pinos Usados | Custo |
|-------------|-------------|--------|--------------|-------|
| **Principal** (econômica) | Uno | 3× IRF520 | 18 (sem botões, com separador) | Baixo |
| **Alternativa B** (misturada) | Mega 2560 | 3× IRF520 | 17 + 4 botões | Médio-Baixo |
| **Alternativa C** (limitada) | Uno | 2× L298N | 10 + 4 botões | *Botões não cabem ❌* |

> A **Alternativa A** (Uno + 3× IRF520) é a opção de menor custo viável para este projeto, desde que se aceite o controle exclusivamente via dashboard web (sem botões físicos).

## Como Rodar

### Setup Automatizado (Recomendado)

Você pode instalar as dependências e criar os arquivos de configuração necessários automaticamente:

```bash
# Windows (PowerShell):
.\scripts\setup.ps1

# Linux / macOS / Git Bash:
bash scripts/setup.sh
```

### Caminho rápido — Simulador (sem hardware)

Para ver o dashboard funcionando sem montar nenhum componente físico:

```bash
cd simulator
npm install
npm start
```
Acessar http://localhost:3000 no navegador.
⚠️ O simulador sobe na mesma porta 3000 usada pelo servidor real (server/) — não rode os dois ao mesmo tempo sem alterar a variável PORT de um deles.

### Sistema Completo (com hardware)

#### Pré-requisitos

- [Arduino IDE](https://www.arduino.cc/en/software) (com suporte a Arduino Uno e ESP32)
- [Node.js](https://nodejs.org/) v22+
- [Mosquitto](https://mosquitto.org/) rodando localmente (porta 1883) — **caminho padrão validado em bancada**. Veja [`docs/broker_local_mosquitto.md`](docs/broker_local_mosquitto.md)
- Conexão Wi-Fi 2.4 GHz para o ESP32
- Conta gratuita no [HiveMQ Cloud](https://cloud.hivemq.com) — apenas para o Teste 6 de migração para broker remoto (TLS/8883)

#### 1. Configurar o Arduino

1. Abrir `arduino/data_flow_inventory/data_flow_inventory.ino`
2. Instalar as bibliotecas **SSD1306Ascii** (Bill Greiman, 1.3.5) e **Stepper** (1.1.3) pelo Gerenciador de Bibliotecas
3. Selecionar placa: **Arduino Uno R3**
4. Fazer upload (com a roda do separador no neutro: não há sensor de referência)

#### 2. Configurar o ESP32

1. Na pasta `esp32/gateway_mqtt/`, criar o arquivo de segredos a partir do exemplo (arquivo **não versionado**, ignorado pelo `.gitignore`):
   ```bash
   copy secrets.h.example secrets.h   # Windows
   cp   secrets.h.example secrets.h   # Linux/Mac
   ```
2. Preencher em `secrets.h` as credenciais de Wi-Fi (`SECRET_WIFI_*`) e do broker (`SECRET_MQTT_*_LOCAL` ou `SECRET_MQTT_*_CLOUD`). **As credenciais não ficam mais no `.ino`.**
3. Abrir `esp32/gateway_mqtt/gateway_mqtt.ino` e definir o modo de conexão pela flag `USE_TLS`:
   - `false` → broker **local** Mosquitto (porta 1883) — ideal para testes sem nuvem. Veja [`docs/broker_local_mosquitto.md`](docs/broker_local_mosquitto.md)
   - `true` → broker **nuvem** HiveMQ Cloud (porta 8883, TLS)
4. Selecionar placa: **ESP32 Dev Module**
5. Fazer upload

> 📘 Para um passo a passo completo (hardware, firmware, broker, servidor e validação), veja [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

#### 3. Rodar o Servidor

```bash
cd server
npm install
# Editar .env conforme o broker escolhido:
#   Local (padrão):  MQTT_BROKER_URL=mqtt://127.0.0.1  | MQTT_PORT=1883
#   Nuvem (HiveMQ):  MQTT_BROKER_URL=mqtts://<cluster>.s1.eu.hivemq.com | MQTT_PORT=8883 + credenciais
npm start
```

#### 4. Acessar o Dashboard

Abrir [http://localhost:3000](http://localhost:3000) no navegador.

## Resultados e conclusão

O projeto foi concluído e apresentado à banca em **08/12/2026**. Os números abaixo vêm dos [resultados de bancada](docs/testes/resultados.md) e do [artigo](docs/artigo/Artigo_TCC_Data_Flow_Inventory.docx).

| Ensaio | Resultado |
|---|---|
| Montagem final (28/10–03/11) | 30 entregas sem falha (10 por esteira), de 4,1 a 6,0 s do pedido à junção, abaixo do prazo de 12,5 s |
| Integração total com o CX9240 (19/11) | Aprovada sem falhas: pedido no navegador até a entrega, estoque no dashboard e registros no historiador SQLite |
| Validação final (19/11–08/12) | 200 ciclos, **87%** das entregas confirmadas pelo sensor; nenhuma peça debitada sem confirmação física |
| Tempo do pedido até a roda (10 ciclos por esteira) | A 8,58 ± 1,32 s · B 7,69 ± 0,39 s · C 5,43 ± 0,30 s |
| Roda separadora (reteste R1, 17/11) | 73,3% de acerto do compartimento (33 de 45), com realinhamento ao neutro a cada volta |
| Software | 103 testes da lógica do firmware no PC, E2E com Playwright e CI |
| Custo dos materiais | R$ 1.427,60 (15 itens; o CX9240 é do laboratório) |

**Conclusão:** a bancada reproduz o ciclo completo de um centro de distribuição (pedido, decisão, movimento e confirmação), a supervisão por marcos impede débito de estoque sem confirmação física, e o simulador, os testes e o CI permitem evoluir o sistema sem depender do hardware. A principal limitação é a precisão da roda separadora, que opera em malha aberta.

**Observações da banca:** a persistência do estoque no próprio Arduino virou o card [#38](https://github.com/MatheusNespolo/DataFlowInventory/issues/38) (EEPROM); o uso de dois microcontroladores está justificado em [`ARCHITECTURE.md`](docs/ARCHITECTURE.md#211-por-que-dois-microcontroladores).

## Próximos Passos

- **Trabalhos futuros:** persistir o estoque na EEPROM do Uno ([#38](https://github.com/MatheusNespolo/DataFlowInventory/issues/38)); sensor de referência (home) na roda separadora; MOSFET de nível lógico no lugar do IRF520; identificação por RFID; ensaios de longa duração; pedidos com mais de uma peça.
- **Estado da bancada:** [resultados de bancada](docs/testes/resultados.md) (fonte única).
- **Planejamento:** o andamento de cada frente está no [GitHub Project](https://github.com/users/MatheusNespolo/projects/3), com os commits e PRs de evidência em cada card.
- **Histórico de mudanças:** [`docs/CHANGELOG.md`](docs/CHANGELOG.md), organizado por marcos.
- **Itens concluídos:** CI/CD, telemetria Prometheus/Grafana, broker HiveMQ Cloud E2E e historiador CX9240 possuem documentação de implementação/validação em [`docs/CI-CD.md`](docs/CI-CD.md), [`observability/README.md`](observability/README.md), [`docs/testes/resultados.md`](docs/testes/resultados.md) e [`docs/INTEGRATION_GUIDE.md`](docs/INTEGRATION_GUIDE.md).
- 📈 **Telemetria histórica (Prometheus + Grafana):** `GET /metrics` no servidor e três dashboards (Visão Geral, Performance e Confiabilidade) em `docs/grafana/`, com stack Docker opcional em `docker-compose.yml`. Ver [`observability/README.md`](observability/README.md).
- 📘 **Guia de implantação:** passo a passo para subir o sistema do zero em [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md); ainda não validado em máquina limpa.

## Equipe

| Nome | |
|------|--|
| **Henrique Moni de Souza** | |
| **Matheus Nespolo Silva** | |
| **Murilo Tolardo da Silva** | |
| **Vitor Marcolongo Silva** | |

**Orientação:** Professora Tatiani de Paula Pinotti Sabaris Meglhioratti e Professor Jorge Antonio Giles Ferrer

## Contribuindo

Contribuições são bem-vindas! Antes de abrir um PR, leia o
[**Guia de Contribuição**](CONTRIBUTING.md) — ele cobre as **regras de segurança**
(segredos em `secrets.h` / `.env`, nunca no código), convenções de commit e as
validações obrigatórias. O histórico de mudanças fica em
[`docs/CHANGELOG.md`](docs/CHANGELOG.md).

⭐ **Se este projeto te ajudou, deixe uma estrela no GitHub!** Sua avaliação nos motiva bastante! 🙏

## Licença

MIT License — Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## Referências

- AFFIA; AAMER (2022) — IoT-based smart warehouse infrastructure
- ALKHATEEB et al. (2022) — Smart Warehouse Management System
- TUBIS; ROHMAN (2023) — Intelligent Warehouse in Industry 4.0
- HUSSEIN; MUHUDIN (2024) — IoT Based Warehouse Management System
- Ver [`docs/artigo/Artigo_TCC_Data_Flow_Inventory.docx`](docs/artigo/Artigo_TCC_Data_Flow_Inventory.docx) para referências completas

---

<div align="center">
<img src="img/dataflow-inventory-icon.svg" width="100" height="100" alt="Icon">
"A forma mais fácil de estagnar é considerar que não há nada a aprender."
</div>
