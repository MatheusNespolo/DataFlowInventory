# Arquitetura Unificada — Data Flow Inventory

> **Documento consolidado de referência técnica**  
> Data: 14/09/2026 · Revisado em 13/10/2026 · Versão: 2.2
> Fonte única de referência técnica. Absorveu o conteúdo de `arquitetura_mqtt.md` e `fluxogramas/fluxograma_funcionamento.md` (removidos em 02/10/2026; o histórico permanece no git). Os diagramas PNG continuam em `docs/fluxogramas/`.

---

## 1. Visão Geral do Sistema

O **Data Flow Inventory** é um protótipo IoT de **intralogística automatizada em escala reduzida**, que simula um centro de distribuição com:

- **3 esteiras transportadoras secundárias** (A, B, C) + 1 principal (direto na fonte)
- **6 sensores infravermelhos** (TCRT5000) para detecção de peças
- **Roda giratória com 3 compartimentos** (motor de passo 28BYJ-48) para separação final
- **Controle centralizado via dashboard web em tempo real**
- **Comunicação bidirecional Arduino ↔ ESP32 ↔ Broker MQTT ↔ Server Node.js ↔ Frontend**

**Setor:** Indústria 4.0 · Automação Industrial · Logística  
**Instituição:** SENAI São Caetano do Sul — Engenharia de Controle e Automação  
**Ano:** 2026

---

## 2. Arquitetura de Comunicação

### 2.1 Camadas (Simplificado)

```
Arduino Uno (FSM) ←→ ESP32 (Gateway MQTT) ←→ Broker ←→ Server Node.js ←→ Dashboard
     ↑                                                            ↑
     └────────────── Simulador (Modo Offline) ─────────────────┘
```

### 2.1.1 Por que dois microcontroladores

A pergunta apareceu na banca (08/12/2026): por que um Arduino Uno **e** um ESP32, se o ESP32 sozinho tem pinos e processamento para tudo? A divisão é uma decisão de projeto, não uma sobra histórica:

- **Controle isolado da rede.** O Uno roda o que precisa ser determinístico: a FSM, os sensores lidos por interrupção, o PWM dos motores e o watchdog de 2 s. O ESP32 cuida do Wi-Fi, do TLS e do MQTT, cujas reconexões levam segundos (o handshake TLS com o HiveMQ Cloud, por exemplo). Uma queda ou lentidão da rede não atrasa nem trava o controle das esteiras, e o Uno continua em estado seguro.
- **Mesma tensão da bancada.** O Uno trabalha em 5 V, como os TCRT5000 e os módulos IRF520. O ESP32 é de 3,3 V: ligado direto à bancada, precisaria de adaptação de nível em todos os sinais, não só na serial.
- **Memória.** Os 2 KB de RAM do ATmega328P não comportam a pilha Wi-Fi e TLS; o firmware atual já é limitado pelo CI a 65% de RAM.
- **Padrão industrial.** É a separação controlador dedicado + gateway de borda da automação: quem controla não depende de quem comunica.
- **Contrato substituível.** A serial em JSON (`type` como discriminador) é a fronteira entre os dois. Qualquer um dos lados pode ser trocado sem mexer no outro; o simulador é a prova, porque substitui o Uno e as esteiras inteiros.

**O custo da escolha:** um segundo firmware para manter e testar, o divisor resistivo de 1 kΩ/2 kΩ na linha TX do Uno → RX2 do ESP32 e mais um ponto de falha na cadeia (por isso o LWT do gateway em `dataflow/status`).

**Persistência do estoque (outra observação da banca):** o saldo vive só na RAM do Uno e volta a `ESTOQUE_INICIAL` (15 por tipo, [`config.h`](../arduino/data_flow_inventory/config.h)) a cada reinício; o retained de `dataflow/estoque` é sobrescrito no `setup()`. A gravação na EEPROM do Uno é trabalho futuro, no card [#38](https://github.com/MatheusNespolo/DataFlowInventory/issues/38).

### 2.2 Tópicos MQTT Principais

| Tópico | Direção | Retained | QoS | Descrição |
|--------|---------|----------|-----|-----------|
| `dataflow/status` | ESP32 → | ✅ | 1 | Gateway online/offline (LWT) — **exclusivo gateway** |
| `dataflow/status/server` | Server → | ✅ | 1 | Server online/offline — **não contamina dataflow/status** |
| `dataflow/estoque` | Arduino → | ✅ | 1 | `{pecaA: N, pecaB: N, pecaC: N}` — sincronismo display/Dashboard |
| `dataflow/eventos` | Arduino → | ❌ | 1 | Histórico de entregas |
| `dataflow/comandos/sub` | Server → | ❌ | 1 | Comandos do dashboard → Arduino |
| `dataflow/comandos/pub` | ESP32 → | ❌ | 1 | Confirmação de comandos encaminhados (`encaminhado`/`rejeitado`) |
| `dataflow/sensores` | ESP32 → | ❌ | — | Leituras dos 6 sensores IR |
| `dataflow/esteiras` | ESP32 → | ❌ | — | Estado ligada/desligada de cada esteira |

`dataflow/status` leva o estado da FSM/uptime **e** a presença do gateway (`{"type":"gateway",...}`, retained via LWT). Os nomes são configuráveis no `server/.env` e nas constantes `TOPICO_*` do `gateway_mqtt.ino`; Arduino/ESP32 e servidor devem usar os **mesmos** nomes.

> ⚠️ **Separação de status:** `dataflow/status` é **exclusivo do gateway ESP32**; o servidor publica em `dataflow/status/server`. Publicar o status do servidor no tópico do gateway sobrescreveria o retained e travaria o dashboard em "ESP32 Offline" (regressão histórica; ver `CHANGELOG.md`).

### 2.3 Fluxos de comunicação

**Dados (Arduino → Dashboard):** o Uno emite JSON pela Serial; o ESP32 lê linha a linha (não bloqueante) e publica no tópico conforme o campo `type`; o servidor recebe a mensagem MQTT e a retransmite por `io.emit(...)`; o frontend atualiza a interface.

**Comando (Dashboard → Arduino):** o frontend faz `socket.emit('solicitar_peca', {peca:'A'})`; o servidor publica em `dataflow/comandos/sub`; o ESP32 traduz para texto (`CMD:PECA:A`) na Serial2; o Uno inicia a FSM (`VERIFICANDO_ESTOQUE`); o ESP32 publica a confirmação em `dataflow/comandos/pub`.

Exemplo de comando publicado pelo servidor:

```json
{"acao":"solicitar_peca","peca":"A","origem":"frontend","clienteId":"<socket_id>"}
```

### 2.4 Formatos de mensagem

**Arduino → ESP32 (Serial JSON, 9600 baud):**

```json
{"type":"status","estado":"ENTREGANDO_PECA","pecaSolicitada":1,"uptime":3600}
{"type":"estoque","pecaA":4,"pecaB":5,"pecaC":5}
{"type":"sensores","topo":{"A":1,"B":0,"C":1},"juncao":{"J1":0,"J2":0,"J3":0}}
{"type":"evento","evento":"entrega","peca":"A","estoqueA":4,"estoqueB":5,"estoqueC":5}
{"type":"evento","evento":"erro","tipo":"timeout","peca":"B"}
{"type":"esteiras","principal":1,"secA":0,"secB":1,"secC":0}
```

Linhas que não são JSON (logs de debug do Arduino) só aparecem no monitor serial do ESP32.

**ESP32 → Arduino (Serial texto):** `CMD:PECA:A`, `CMD:PECA:B`, `CMD:PECA:C`, `CMD:RESET`. Só pela USB (Serial Monitor), nunca pelo ESP32: `CMD:SEP:A|B|C|0`, teste de bancada do separador (gira a roda sem passar pela FSM).

**Frontend → Servidor (Socket.IO):** `socket.emit('solicitar_peca', { peca: 'A' })` e `socket.emit('reset_sistema')`.

### 2.5 Broker e segurança

| Opção | Uso | Detalhes |
|---|---|---|
| **Mosquitto local** | bancada/desenvolvimento | porta 1883, sem TLS, rede confiável; passo a passo e firewall em `docs/broker_local_mosquitto.md` |
| **HiveMQ Cloud** | broker remoto | TLS na porta 8883; crie as credenciais no cluster, preencha `MQTT_BROKER_URL` (`mqtts://<cluster>.s1.eu.hivemq.com`), `MQTT_PORT`, `MQTT_USERNAME` e `MQTT_PASSWORD` em `server/.env` e, no ESP32, `SECRET_MQTT_*_CLOUD` em `secrets.h` com `USE_TLS=true` |

- **Credenciais** ficam só no `server/.env` e no `secrets.h` (ambos não versionados), nunca no `.ino`.
- **Client ID único** por dispositivo (`dataflow-esp32-gateway`, `dataflow-node-server`).
- **Certificados:** o protótipo usa `setInsecure()` no ESP32; em produção, use `setCACert()` com a raiz do broker (ISRG Root X1 no HiveMQ Cloud).
- Alternativas de nuvem (não usadas): AWS IoT Core e Azure IoT Hub.

### 2.6 Bibliotecas

| Componente | Bibliotecas |
|---|---|
| Arduino Uno | `Wire`, `SSD1306Ascii` (display OLED), `Stepper` (o JSON é montado à mão, sem `ArduinoJson`) |
| ESP32 | `WiFi`, `WiFiClientSecure`, `PubSubClient`, `ArduinoJson` |
| Servidor Node.js | `express`, `socket.io`, `mqtt`, `dotenv`, `prom-client` |
| Frontend | Socket.IO Client, JavaScript vanilla, CSS3 (sem build) |

---

## 3. Máquina de Estados (Arduino)

**5 estados** (firmware v3.0 — código em `arduino/data_flow_inventory/src/logica/fsm.cpp`):
1. **AGUARDANDO_PEDIDO** → recebe comando
2. **VERIFICANDO_ESTOQUE** → checagem prévia, sem ligar o motor: contador > 0, peça no sensor do topo, junção livre
3. **ACIONANDO_ESTEIRA** → liga o motor da esteira escolhida (kick-start em **PWM 255** por **kickMs**) e depois aplica o **PWM de regime** da própria esteira, parâmetros calibrados em bancada (valores atuais em `PARAM_ESTEIRA_A/B/C`, no `config.h`; histórico da calibração nos [resultados de bancada](testes/resultados.md)).
4. **ENTREGANDO_PECA** → supervisão por marcos (abaixo); o estoque é debitado na confirmação da junção
5. **ERRO** → motores desligados a cada ciclo; só sai com `CMD:RESET`

**Supervisão da entrega por marcos** (prazos por esteira em `arduino/data_flow_inventory/config.h`):

| Marco | Prova | Prazo padrão | Falha → erro | Estoque |
|---|---|---|---|---|
| M1 Partida | sensor de topo fica livre | 3 s após ligar | `motor_sem_avanco` (motor parado na hora) | não debita |
| M2 Trânsito | junção registra uma passagem (pulso ≥ 20 ms, capturado por interrupção) | 12,5 s após ligar | `timeout` (retirar a peça da esteira) | não debita |
| Confirmação | — | — | — | **debita** e publica a entrega |
| M3 Saída | motor segue 3 s; no fim a junção precisa estar livre | 3 s | `peca_presa_saida` | já debitado |

```mermaid
flowchart LR
    P[Pedido] --> V{Checagem prévia}
    V -- falha --> E[ERRO]
    V -- ok --> M1{M1: topo livre em 3 s?}
    M1 -- não --> E
    M1 -- sim --> M2{M2: junção em 12,5 s?}
    M2 -- não --> E
    M2 -- sim --> D[Debita estoque e publica entrega]
    D --> M3{M3: junção livre após 3 s?}
    M3 -- não --> E
    M3 -- sim --> A[AGUARDANDO_PEDIDO]
    E -- CMD:RESET --> A
```

**Erros que levam a ERRO (exigem CMD:RESET):**
- `sem_estoque` — contador da peça zerado
- `sem_peca_topo` — contador > 0, mas sem peça no sensor do topo
- `juncao_obstruida` — sensor de junção já ocupado antes de ligar o motor (na verificação ou no próprio ciclo da partida)
- `motor_sem_avanco` — M1: o topo não liberou no prazo (motor travado, fraco ou peça presa no início)
- `timeout` — M2: a peça saiu do topo e não chegou à junção no prazo
- `peca_presa_saida` — M3: a junção continuou ocupada no fim da saída
- `sem_energia` — os 6 sensores ficaram ocupados juntos por 500 ms, em qualquer estado: a fonte dos periféricos foi desligada (o Uno e o ESP32 seguem ligados pela USB, e os sensores sem alimentação leem "ocupado"). Os 3 topos ocupados são normais (estoque), mas as 3 junções ocupadas juntas não acontecem em operação. Durante uma entrega, uma junção de **outra** esteira ocupada adia a confirmação da passagem por até 1 s, para a queda não debitar o estoque; o limite evita que uma junção obstruída trave a entrega. É uma heurística: não percebe a queda só da fonte de 5 V dos motores das esteiras (nesse caso sai `motor_sem_avanco`). Display: "ERRO: Energia / Verifique fonte"; dashboard: faixa de alerta. Melhoria contínua identificada na bancada da Semana 13 (card [#80](https://github.com/MatheusNespolo/DataFlowInventory/issues/80))

**Rejeições (não mudam o estado):**
- `peca_invalida` — formato diferente de `CMD:PECA:` + A, B ou C
- `ocupado` — pedido com a FSM fora de AGUARDANDO_PEDIDO (o campo `peca` é a peça pedida)
- `comando_desconhecido` — linha não reconhecida

**Campos opcionais (v3.0)** — as mensagens da v2.x continuam idênticas; os campos abaixo só são acrescentados no fim:
- `evento: inicio` → `reset` (`energia`, `reinicio`, `watchdog` ou `brownout`), `lcd` (`true`/`false`), `ram_livre`
- `type: status` → `ram_livre`, `lcd_end` (endereço I²C do display OLED em uso: `60` = 0x3C ou `61` = 0x3D; `0` = display fora), `i2c_n` (dispositivos que responderam na última varredura do barramento) e `lcd_quedas` (vezes em que o display parou de responder em operação). Os nomes `lcd*` ficaram do LCD 16x2 que o OLED substituiu
- `evento: erro` → `fase` (`verificacao`, `partida`, `transito`, `saida`), `t_ms` (desde a partida do motor), `bordas_juncao`

**Robustez:** watchdog de 2 s (o Uno reinicia sozinho se o loop travar; quando o watchdog avisa a trava, os motores são desligados na hora, antes do reset); o display OLED é procurado varrendo o barramento I²C (0x3C primeiro, depois 0x3D) e, se não responder, o sistema segue sem ele; se o barramento I²C travar durante a operação, o display é desligado em vez de travar o loop e **o firmware tenta religá-lo** com o sistema parado (a cada 5 s, dobrando até 60 s se não adiantar); a confirmação da junção ignora uma ocupação que começou antes da partida do motor; o estoque não é persistido (volta a 15 no boot) e o campo `reset` do `inicio` diz por que o Uno reiniciou. Abrir a Serial Monitor reinicia o Uno (auto-reset da USB), o que aparece como `reset: reinicio`.

**Decisões de projeto da v3.0** (registradas na revisão de código de 03/10/2026):
- **Código antigo fora do `.ino`:** o trecho comentado dos botões físicos não foi levado para a v3.0 e continua só no histórico do git (firmware v2.1; o commit `fddde08` serve de rollback para a v2.x). O do separador foi reescrito sem bloqueio e está ativo em `src/hw/separador.*` (ver §6.2).
- **Nenhum débito sem passagem:** o estoque só é debitado com uma passagem de pelo menos 20 ms na junção da esteira pedida, iniciada depois da partida do motor. Duas brechas foram fechadas além do plano inicial: a interrupção marcar a ocupação depois da leitura do relógio e uma junção ocupada entre a checagem prévia e a partida. Um pulso que atravessa a partida também não confirma. O teste dessa regra varre combinações de peça, junção, largura e instante.
- **Display é opcional e se recupera:** se o I²C travar em operação, o display é desligado e o sistema segue; com os motores parados (`AGUARDANDO_PEDIDO` ou `ERRO`), o firmware refaz a busca e a inicialização (~0,1 s com o OLED; eram ~1 s com o LCD 16x2, por causa do `delay(1000)` da biblioteca dele). Nunca com motor ligado. O `status` informa `lcd_end`, `i2c_n` e `lcd_quedas` para diagnosticar pelo dashboard ou pelo `mqtt_probe`.
- **Saída segura:** a interrupção do watchdog (`WDT_vect`) desliga os motores antes do reset.
- **Causa do reset:** a energização acende PORF e BORF juntos, e isso é reportado como `energia`, não como `brownout`.
- **Limitador de rajada:** a interrupção de um sensor de junção que oscila no limiar é limitada, para não prender o loop.
- **Prazos protegidos:** `static_assert` no `.ino` exige prazos coerentes por esteira; a biblioteca do display fica fixada no CI (SSD1306Ascii 1.3.5; era a LiquidCrystal I2C 1.1.2 até a troca do LCD pelo OLED, em 27/10/2026).

**Limitações conhecidas da v3.0** (aceitas por serem raras; nenhuma foi corrigida):
- Depois de uma rajada de ruído durante a checagem prévia, a janela de proteção contra ocupação anterior à partida cresce para cerca de 5 ms.
- Um kick-start extra pode ocorrer depois de uma trava do loop de 2 s ou mais.
- Pulsos acima de 100 kHz não são pegos pelo limitador de rajada.
- Falta um teste automatizado de "12499 ms sem passagem" (o de 12500 ms e os de pulso de 19/20 ms existem).
- **Validação em bancada:** sensores, motores e alimentação do firmware v3.0 foram validados em 13/10 (itens 1.1–1.11 e Bloco 2, ver o [roteiro da Semana 8](testes/roteiros/semana_08_05-09_outubro.md)); as limitações acima continuam valendo. O roteiro usado ([`firmware_uno_v3_validacao.md`](https://github.com/MatheusNespolo/DataFlowInventory/blob/4c8ae6c/docs/testes/roteiros/firmware_uno_v3_validacao.md)) foi removido do repositório em 27/10; o link aponta para a última versão.

**Diagramas:**

As imagens abaixo são anteriores à v3.0 e não mostram os marcos; vale o diagrama Mermaid acima.

![Máquina de estados (FSM) - Arduino Uno](fluxogramas/maquina_de_estados_fsm_arduino_uno.png)

![Fluxograma operacional — ciclo de um pedido](fluxogramas/fluxograma_operacional_ciclo_pedido.png)

**Observações:**
- **Botões físicos desabilitados:** o controle é feito exclusivamente pelo dashboard (comandos via MQTT). Os botões permanecem no hardware para eventual fallback.
- **Modo simulador:** no `simulator/`, a FSM roda em JavaScript e as etapas de MQTT/ESP32/Arduino são substituídas por temporizadores; o frontend recebe os mesmos eventos Socket.IO.
- **Separador (roda giratória):** ainda não incluído no fluxo; será adicionado quando o motor for definido e o código habilitado.

---

## 4. Hardware

| Componente | Qtd | Arduino Pins | Alimentação |
|-----------|-----|-------------|-------------|
| Motor DC (esteiras) | 3 | PWM 9, 10, 11 | 5V (fonte chaveada 5 V / 6 A, via IRF520) |
| Sensor IR TCRT5000 | 6 | A0, A1, A2, A3, 2, 4 | 5V |
| Display OLED 0,96" I2C (SSD1306, 128x64) | 1 | SDA/SCL (A4/A5) | 3,3–5V |
| Motor de Passo 28BYJ-48 (Separador, versão de 12 V) | 1 | 5, 6, 7, 8 (ULN2003) | 12V (fonte dedicada) |

**Ligação serial Uno ↔ ESP32 (9600 baud):**

| Arduino Uno | ESP32 | Observação |
|---|---|---|
| TX (pino 1) | RX2 (GPIO16) | **via divisor de tensão** 1 kΩ + 2 kΩ (Uno é 5 V, ESP32 é 3,3 V) |
| RX (pino 0) | TX2 (GPIO17) | direto (3,3 V é lido como HIGH pelo Uno) |
| GND | GND | comum obrigatório |

> ⚠ **Upload no Uno:** os pinos 0/1 são compartilhados com o USB. Desconecte o ESP32 desses pinos durante o upload.

> 📐 **Diagrama elétrico completo:** [`docs/fluxogramas/Diagrama elétrico.png`](fluxogramas/Diagrama%20el%C3%A9trico.png) — esquema unifilar com todos os componentes, pinagem, alimentação e proteções recomendadas (fusível 12V, diodos flyback nos motores DC). Fonte editável: [`Diagrama elétrico.pptx`](fluxogramas/Diagrama%20el%C3%A9trico.pptx). *(Publicado em 23/09/2026)*

---

## 5. Modos de Operação

- **Modo 1:** Hardware Real + MQTT Local (Mosquitto)
- **Modo 2:** Hardware Real + MQTT Remoto (HiveMQ Cloud / TLS 8883)
- **Modo 3:** Simulador Offline (sem hardware, Node.js)
  - Modo Beckhoff: `MQTT_PUBLISH=true npm start` (publica estoque em MQTT opcionalmente)

---

## 6. Integrações Planejadas

### 6.1 Beckhoff CX9240 (Historiador Local MQTT → SQLite)

**Status:** 🟡 **PARCIALMENTE VALIDADO** — persistência e DB comissionados (15/09/2026); fluxo completo Arduino/ESP32 → HiveMQ Cloud → Node.js → CX9240 homologado em 19/09/2026. Pendências: E2E automatizado (card #27) e confirmação do contrato `dataflow/eventos` com o firmware real (ver `docs/INTEGRATION_GUIDE.md` §1.5).

- **Hardware/OS:** Beckhoff CX9240 rodando TwinCAT 3 em RT Linux ARM64.
- **Banco de Dados:** SQLite local (`/var/lib/dfi/historian.db`) em modo WAL, operado via TF6420 Database Server (SQL Expert Mode).
- **Assinatura MQTT:** TF6701 IoT Communication assinando `dataflow/estoque` e `dataflow/eventos` (QoS 1).
- **Tabelas:** `estoque_hist` (snapshots por alteração e amostragem periódica) e `eventos_hist` (histórico de entregas, erros e alarmes).
- **Integração:** Validado de ponta a ponta com o simulador `DataFlowInventory` (`MQTT_PUBLISH=true`).
- **Contrato do simulador:** tópico `dataflow/estoque`, payload `{"type":"estoque","pecaA":N,"pecaB":N,"pecaC":N}`, QoS 1, retained (o CX9240 recebe o último estoque mesmo conectando depois). A publicação é **opcional** (`MQTT_PUBLISH=true npm start` ou `npm run start:mqtt` em `simulator/`) e não bloqueia o dashboard se o broker falhar. É unidirecional: o simulador não assina nenhum tópico do Beckhoff.

  | Variável (simulador) | Padrão | Descrição |
  |---|---|---|
  | `MQTT_PUBLISH` | `false` | habilita a publicação do estoque |
  | `MQTT_BROKER_URL` / `MQTT_PORT` | `mqtt://127.0.0.1` / `1883` | broker |
  | `MQTT_USER` / `MQTT_PASS` | — | credenciais, se houver (o servidor `server/` usa `MQTT_USERNAME` / `MQTT_PASSWORD`) |
  | `MQTT_TOPIC_ESTOQUE` | `dataflow/estoque` | tópico de publicação |

  Passo a passo do lado Beckhoff (DDL SQL, TwinCAT 3): `docs/INTEGRATION_GUIDE.md`.

### 6.2 Separador — Roda de Separação

**Status:** 🟢 **IMPLEMENTADO E VALIDADO EM BANCADA:** volta completa e modo automático aprovados em 04/11/2026; roda fixada no motor, com giro e posições testados. Integração total: ver [resultados de bancada](testes/resultados.md). **Histórico (18/10/2026):** O firmware Uno v3.0 foi validado em bancada em 13/10/2026; o separador foi implementado depois e testado no PC (lógica do giro, do modo automático e do protocolo) e na compilação. **Relato da equipe (depois da implementação):** o giro isolado pelos comandos `CMD:SEP:A`, `B` e `C` funcionou; repetibilidade, aquecimento e os demais critérios do roteiro não foram registrados.

- **Ligação:** ULN2003 IN1..IN4 nos pinos **5, 6, 7 e 8** do Uno (livres; fora da serial, dos sensores, do I²C e dos motores DC). Motor na versão de 12 V, com fonte de **12 V dedicada** e GND comum; nunca pelo 5 V do Uno via USB. Biblioteca `Stepper` 1.1.3.
- **Não bloqueia:** `Stepper::step()` espera ativamente (~2 s para 120° a 10 RPM, o mesmo tempo do watchdog), então `src/logica/plano_separador.*` (testada no PC) dá no máximo 1 passo por volta do `loop()`, nunca em rajada, e solta as bobinas depois de 0,5 s parada e no ISR do watchdog.
- **Automático (padrão, `SEPARADOR_AUTOMATICO 1` em `config.h`):** a roda se prepara de acordo com a peça pedida. Ela parte assim que a checagem prévia aprova o pedido (estado `ACIONANDO_ESTEIRA`), antes de o motor da esteira ligar e bem antes da confirmação da entrega, então tem de ~3 s a 12,5 s (o giro leva ~2 s por 120°) para chegar ao compartimento; um pedido recusado (sem estoque, sem peça, junção obstruída) não gira a roda. Depois da entrega ela **fica** no compartimento (a peça ainda percorre a esteira principal) e só vai a outro no pedido seguinte. Lógica em `src/logica/separador_auto.*` (testada no PC, inclusive com a FSM real). `SEPARADOR_ESPERA_APOS_ENTREGA_MS` (padrão 0) atrasa a troca de compartimento se pedidos seguidos puderem tirar a roda do lugar antes de a peça anterior cair; o tempo da peça na esteira principal **não foi medido**.
- **Manual:** o comando de bancada `CMD:SEP:A|B|C|0` (Serial Monitor) continua valendo; com `SEPARADOR_AUTOMATICO 0` é o único modo.
- **Posições:** `SEPARADOR_GRAUS_A/B/C/NEUTRO` em `config.h` (padrão A 120°, B 240°, C e neutro 0°); a roda real define os valores. `SEPARADOR_PASSOS_POR_VOLTA` foi medido em bancada (04/11/2026): com os ~2038 do 28BYJ-48 padrão (engrenagem 63,68:1) a roda dava só meia volta; com 4076 a volta fecha na marca. `SEPARADOR_PASSOS_BIBLIOTECA` (4096) só define o ritmo da biblioteca; arredondar os passos por volta para esse valor desalinharia os compartimentos.
- **Em aberto:** sem sensor de referência (a roda é suposta no neutro ao ligar e a posição se perde em qualquer reinício do Uno); o sentido de giro e o tempo da peça até o fim da esteira principal precisam ser medidos; a rotação em ciclos seguidos muito próximos pode mover a roda antes de a peça anterior chegar.

Procedimento: [guia de bancada do separador](https://github.com/MatheusNespolo/DataFlowInventory/blob/4c8ae6c/docs/testes/roteiros/separador_bancada.md) (removido do repositório em 27/10; link para a última versão). Validação com a roda impressa: Bloco 4 do [roteiro da Semana 11](testes/roteiros/semana_11_26-30_outubro.md).

**Hardware:** Motor 28BYJ-48 + ULN2003 (pinos 5-8)  
**Integração:** a roda se prepara quando a checagem prévia aprova o pedido (fora da FSM e sem bloqueio) e fica no compartimento depois da entrega; `SEPARADOR_AUTOMATICO` em `config.h`

---

## 7. Observabilidade

> **Escopo:** métricas de **performance e infraestrutura** do servidor Node.js. Elas **complementam** (não substituem) o historiador SQLite do Beckhoff CX9240 (§6.1), que guarda os dados de **negócio** — estoque e eventos com precisão por evento.

### 7.1 Arquitetura

`server.js` (métricas em memória) ← `GET /metrics`, consulta a cada 5 s ← **Prometheus** (Docker) → **Grafana** (Docker, dashboards em `docs/grafana/`).

- O servidor **nunca empurra dados**: se o stack estiver desligado, nada muda no `server.js`. O stack é opcional e voltado a desenvolvimento.
- `GET /metrics` fica na mesma porta do servidor (3000) e segue o padrão aberto do `/api/status`. Nenhum rótulo carrega `brokerUrl`, usuário ou senha.
- A lógica é isolada em `server/metrics.js` (fachada sobre `prom-client`, com registro próprio); o `server.js` só chama ganchos. **Todo método da fachada é à prova de falha** (`try/catch` interno), porque o servidor encerra o processo em qualquer `uncaughtException`.

### 7.2 Catálogo de métricas (prefixo `dfi_`)

Os rótulos de evento, tópico, tipo de erro, resultado, peça e esteira só recebem valores de listas permitidas (qualquer outro vira `outro`); `rota` usa o caminho registrado no Express (ou `estatico`/`nao_encontrada`), sempre um conjunto finito.

| Métrica | Tipo | Rótulos | O que mede |
|---|---|---|---|
| `dfi_mqtt_publish_ack_seconds` | histograma | `topic` | tempo do `publish` até o PUBACK do broker (QoS 1) |
| `dfi_command_confirmation_seconds` | histograma | `acao`, `status` | comando aceito → confirmação do gateway ESP32 |
| `dfi_http_request_duration_seconds` | histograma | `rota`, `metodo`, `codigo` | tempo de resposta da API (o `/metrics` não entra) |
| `dfi_events_total` | contador | `evento` | eventos do Arduino por tipo (`pedido`, `entrega`, `erro`, `inicio`) |
| `dfi_mqtt_messages_total` | contador | `topic` | mensagens MQTT recebidas (throughput) |
| `dfi_mqtt_connected` | gauge | — | 1 se conectado ao broker |
| `dfi_mqtt_uptime_seconds` | gauge | — | tempo conectado sem cair (0 se offline) |
| `dfi_mqtt_reconnects_total` | contador | — | conexões restabelecidas após uma queda (a primeira conexão não conta) |
| `dfi_mqtt_errors_total` | contador | `tipo` | erros MQTT (`conexao`, `json_invalido`, `publicacao`, `inscricao`) |
| `dfi_gateway_online` | gauge | — | 1 se o gateway ESP32 está online (LWT) |
| `dfi_gateway_offline_total` | contador | — | vezes em que o LWT do gateway foi disparado (transição online → offline) |
| `dfi_commands_total` | contador | `resultado` | comandos: `publicado`, `falha_publicacao`, `peca_invalida`, `rate_limit`, `broker_offline` |
| `dfi_command_unconfirmed_total` | contador | — | comandos sem confirmação do gateway dentro do timeout |
| `dfi_command_confirmation_orphan_total` | contador | — | confirmações do gateway sem comando pendente |
| `dfi_websocket_clients` | gauge | — | dashboards conectados por WebSocket |
| `dfi_stock_pieces` | gauge | `peca` | peças em estoque (A, B, C) |
| `dfi_conveyor_on` | gauge | `esteira` | 1 se a esteira está ligada (`principal`, `secA`, `secB`, `secC`) |

Também são expostas as métricas padrão do `prom-client` (`process_*` e `nodejs_*`: CPU, memória, atraso do event loop), que mostram o overhead do próprio servidor.

### 7.3 Como cada medição é feita

- **Publish → ack:** cronometra o callback do `publish` QoS 1 do comando.
- **Comando → confirmação:** o firmware do ESP32 confirma em `dataflow/comandos/pub` com `acao`, `peca` e `status` (`encaminhado`/`rejeitado`), **sem id de correlação** (e a rejeição nem ecoa a peça). O servidor casa por ordem de chegada (fila FIFO por `acao|peca`; sem peça, com o pendente mais antigo da ação). Comandos sem resposta em `METRICS_CONFIRMACAO_TIMEOUT_MS` (padrão 10000) contam em `dfi_command_unconfirmed_total`; confirmações sem pendente, em `dfi_command_confirmation_orphan_total`.
- **Gateway offline:** só a transição online → offline conta. O LWT retido que o servidor recebe ao reconectar não é uma queda nova.
- **Estoque:** gauge atualizado a cada mensagem MQTT de estoque (o Prometheus lê o último valor a cada scrape de 5 s). A variação exata por evento fica no SQLite do CX9240.

### 7.4 Stack e dashboards

- `docker-compose.yml` (raiz): Prometheus `v3.15.0` e Grafana OSS `12.4.3`, portas presas ao `127.0.0.1` (9090 e 3030), senha do Grafana obrigatória (`GRAFANA_ADMIN_PASSWORD` em `observability/.env`).
- Dashboards versionados em `docs/grafana/`: **Visão Geral**, **Performance** (p50/p95/p99) e **Confiabilidade**.
- Passo a passo, smoke test e problemas comuns: `observability/README.md`.

### 7.5 Limitações conhecidas

- O casamento comando → confirmação é aproximado enquanto o firmware não devolver um id de correlação.
- Percentis só existem quando há amostras na janela (sem comandos, os painéis de latência ficam vazios).
- A execução real do stack e a renderização dos painéis foram validadas em 01/10/2026; o roteiro de verificação é `scripts/observability-smoke.*`; os testes automatizados (`test/server_metrics`) não usam Docker.

## 8. Documentação Correlata

- `README.md` — Visão geral + quick start
- `docs/fluxogramas/Diagrama elétrico.png` — **[NOVO]** Esquema unifilar completo do protótipo *(23/09/2026)*
- `docs/broker_local_mosquitto.md` — Setup Mosquitto + firewall
- `docs/testes/plano_de_testes.md` — Testes B0–6: como testar
- `docs/testes/resultados.md` — Estado da bancada, registro de resultados e diário (fonte única)
- `docs/CI-CD.md` — **[NOVO]** GitHub Actions, validações, pipelines
- `docs/INTEGRATION_GUIDE.md` — **[NOVO]** Integração Beckhoff + Separador
- `CONTRIBUTING.md` — Fluxo de trabalho, PRs, validações
- `docs/CHANGELOG.md` — Histórico de mudanças
- `observability/README.md` — **[NOVO]** Stack de observabilidade (Prometheus + Grafana): passo a passo, smoke test e problemas comuns
- `docs/grafana/` — **[NOVO]** Dashboards do Grafana versionados (Visão Geral, Performance, Confiabilidade)

