# Resultados de Bancada — Data Flow Inventory

**Fonte única do estado da bancada.** Este documento guarda o que foi **executado** e o que resultou: o estado atual, a tabela de resultados por teste e o diário de bancada. Os procedimentos (como testar) ficam no [`plano_de_testes.md`](plano_de_testes.md), o planejamento de cada semana nos [roteiros semanais](roteiros/), e os outros documentos (README, CHANGELOG, guias) apontam para cá em vez de copiar o status.

**Como registrar:** ao fim de cada dia de bancada, (1) atualize o **Estado atual** abaixo, (2) acrescente ou atualize a linha do teste no **Registro de Resultados** e (3) acrescente um bloco datado no fim do **Diário de bancada**. Só fatos com evidência; o que não foi feito fica como pendente.

---

## Estado atual

**Situação final (08/12/2026) — projeto concluído e apresentado à banca:** a **integração total com o CX9240** (I2) foi feita em **19/11** e **aprovada sem falhas**: cada pedido do navegador percorreu servidor, broker MQTT e gateway ESP32 até o Arduino, a esteira certa entregou com confirmação do sensor, o estoque atualizou no dashboard e os registros chegaram a `estoque_hist` e `eventos_hist` no CX9240, com a roda separadora realinhada ao neutro a cada ciclo. Depois disso, durante a **validação final** (V1, entre 19/11 e 08/12), a equipe instalou **guias laterais** nas esteiras (na A a peça caía para fora), modificou a roda separadora e tentou de novo calibrar o giro do motor de passo. Na validação, com **200 ciclos**, **87%** das entregas foram confirmadas pelo sensor, sem nenhum débito sem confirmação física; tempos do pedido até a chegada à roda: **A 8,58 ± 1,32 s, B 7,69 ± 0,39 s, C 5,43 ± 0,30 s**. O projeto foi apresentado à **banca em 08/12/2026**, com sucesso. Os motores das esteiras são alimentados por **fonte chaveada de 5 V / 6 A** (a documentação anterior dizia 12 V); o motor de passo segue em 12 V, com fonte própria.

**Situação de validação atualizada (bancada, 18/11/2026):** as três esteiras rodaram em bancada em 21/10, com PWM e kick registrados (`ddf526a`, `1e8fbf1`, `d4ecc2f`). Na Semana 11 (montagem final na base), a **esteira A** foi montada e fez 10 entregas sem falha em 28/10 (4650–5000 ms, igual à calibração), e a **esteira B** foi montada e testada em 29–30/10; foram feitas **10 entregas de cada esteira (A e B)**, com tempo de entrega considerado aceitável, entre **5000 e 6000 ms**. Nenhuma mudança de firmware ou de parâmetros; peça improvisada (as peças impressas em 3D ainda não foram usadas). O **display OLED chegou** em 03/11 e será testado na Semana 12. Na Semana 12, em 03/11, a **esteira C foi integrada** à base e fez **10 entregas entre 4103 e 5069 ms**, e o **display OLED foi testado com sucesso** (reteste B3). Com isso, **as três esteiras estão montadas na base e aprovadas**. O giro do **separador**, que era cerca de metade do esperado, foi corrigido em 04/11 com 4076 passos por volta (`99786b7`): **a volta fecha e a roda se prepara a tempo de receber as peças**. Tempos medidos em 04/11: **A 5513 ms (aceito como referência), B 4437 ms, C 4086 ms**. A **integração das esteiras A+B+C** foi feita: entregas consistentes, sem perda de conexão e sem reinício do Uno ou do ESP32. Em 05–06/11, a **roda separadora foi fixada no motor de passo**, e o giro e as posições foram testados com ela acoplada. **Decisão da equipe:** o transporte não usará peças impressas em 3D; os produtos, que seriam feitos à mão, foram **comprados** prontos (12/11). Na Semana 13, a **roda separadora foi montada na base** (fotos de 10/11 em [`img/prototipo/`](../../img/prototipo/)), e o trabalho foi apresentado no **CONIC** com sucesso.

**Teste dos produtos (12/11):** os produtos **A e C nem sempre passam da esteira secundária para a principal** (ajuste mecânico), e a **roda separadora gira menos que deveria**, então o produto nem sempre cai no compartimento certo (ajuste fino das configurações).

**Semana 14 (16/11):** a **detecção da falta de energia dos periféricos** (B4, card [#80](https://github.com/MatheusNespolo/DataFlowInventory/issues/80)) foi testada na bancada. Na calibração da roda, com **7 RPM** todos os produtos caem nos compartimentos certos na primeira volta, mas a marca da roda vai se afastando da marca da base nas voltas seguintes; com **6 RPM**, a roda fica muito fora das posições. Configuração em teste: 4096 passos por volta e 7 RPM (`2a1f775`).

**Semana 14 (17/11):** a **calibração da roda foi interrompida** com resultado **razoável** (7 RPM, 4076 passos, `8ad2700` e `459184a`), mas a roda **deve ser ajustada ao neutro a cada volta**. O acabamento da elétrica, da base e dos cabos e o ajuste da passagem de A e C foram concluídos. No reteste, com 15 ciclos por esteira, houve **5 falhas na A, 3 na B e 4 na C**: os produtos nem sempre caem no compartimento certo da roda. Em 18/11 não há bancada (melhorias de acabamento); a **integração geral** fica para **19/11**.

**Observações da banca (08/12/2026) e trabalhos futuros:** (1) persistir o estoque na EEPROM do Uno (card [#38](https://github.com/MatheusNespolo/DataFlowInventory/issues/38)); (2) a pergunta sobre os dois microcontroladores está respondida em [`ARCHITECTURE.md` §2.1.1](../ARCHITECTURE.md#211-por-que-dois-microcontroladores). Também ficam como trabalho futuro: sensor de referência (home) na roda separadora, MOSFET de nível lógico no lugar do IRF520, RFID e ensaios de longa duração. Não há pendência de bancada.

---

## Registro de Resultados

| # | Teste | Data | Resultado | Observações |
|---|-------|------|-----------|-------------|
| B0.1 | Setup da placa (Blink + Serial) | 12/08/2026 | ✅ Aprovado | Teste inicial |
| B0.2 | Sensor IR isolado | 01/09/2026 | ✅ Aprovado | Sensores TCRT5000 testados e calibrados isoladamente (sensores de topo e de junção para as esteiras adicionais B e C) |
| B0.3 | Motor isolado (IRF520) | 12/08/2026 | ✅ Aprovad | PWM mínimo: 150 |
| 1 | Serial Arduino ↔ ESP32 | 12/08/2026 | ✅ Aprovado | JSON recebido corretamente no ESP32 |
| B1 | Bancada 3.1 — Ciclo completo | 18/08/2026 | ✅ Aprovado | tempo_ms: 5000 · PWM mínimo: 150 (calibrações aplicadas ao sketch principal) |
| B2 | Bancada 3.2 — Sem estoque | 18/08/2026 | ✅ Aprovado | Rejeição `peca_indisponivel` + recuperação via reset OK |
| B3 | Bancada 3.3 — LCD I2C | 18/08/2026 | ✅ Aprovado | Endereço I2C: 0x27 |
| B3 (reteste) | Bancada 3.3 — Display OLED 0,96" (SSD1306) | 03/11/2026 | ✅ Aprovado | Display OLED testado com sucesso na bancada (substituiu o LCD 16x2, que tinha `i2c_n 0`) |
| 2 | ESP32 → Broker → Node.js | 25/08/2026 | ✅ Aprovado | JSONs do Uno chegam via ESP32 aos tópicos dataflow/#; broker 0.0.0.0:1883 OK |
| 3 | Comando via MQTT Box | 01/09/2026 | ✅ Aprovado | Comando direto via MQTT Box em `dataflow/comandos/sub` validado de forma desacoplada; ESP32 repassa `CMD:PECA:A` e FSM aciona esteira com confirmação em `dataflow/comandos/pub` |
| 4 | End-to-End (Dashboard) | 25/08/2026 | ✅ Aprovado | Pedido de peça A via Dashboard → esteira parte → entrega completa |
| 5 | Três esteiras (A + B + C) | 08–12/09/2026 | ✅ Aprovado | 3 esteiras integradas (3× IRF520 + 6× TCRT5000), entregas A/B/C e rejeições validadas |
| 6 | Migração para broker remoto (HiveMQ Cloud) | 02/09 e 19/09/2026 | ✅ Aprovado | Conexão TLS 8883 e tópicos retained OK (02/09); ponta a ponta com o sistema real e o CX9240 em 19/09 (ver diário) |
| S | Scripts de Setup e CI/CD (S1–S6) | 15/09/2026 | ✅ Aprovado | Scripts `.sh`/`.ps1` (setup, validate-env, precommit), GitHub Actions e saneamento Git |
| 7.D | Diagnóstico IRF520 B/C (Semana 7) | 03/10/2026 | ✅ Aprovado | B e C movem; entrega ótima e timeout até o `ERRO` OK (firmware anterior à v3.0). Módulo IRF520 e motor da C trocados; C usa provisoriamente o módulo da A |
| BK | Beckhoff — Historiador SQLite (CX9240) | 15/09/2026 | ✅ Aprovado | Persistência no SQLite local (`/var/lib/dfi/historian.db`) via TF6701 + TF6420 validada com simulador MQTT |
| M1 | Montagem mecânica das esteiras | 15/09/2026 | ✅ Aprovado | Alinhamento e fixação das esteiras na estrutura mecânica concluídos |
| S1 | Separador — volta completa e modo automático | 04/11/2026 | ✅ Aprovado | Com 4076 passos por volta (`99786b7`), a volta fecha na marca e a roda chega a tempo de receber as peças. Roda fixada no motor em 05–06/11, com giro e posições testados com ela acoplada |
| S2 | Separador — calibração com a roda montada na base | 16–17/11/2026 | ⚠️ Interrompida | 16/11, 7 RPM e 4096 passos (`2a1f775`): 1ª volta com todos os produtos no compartimento certo; a marca se afasta nas voltas seguintes. 6 RPM: muito fora das posições. 17/11, 7 RPM com 4096 e com 4076 passos: mais próximo do esperado, mas ainda perde alguns passos por volta. Resultado razoável; a roda deve ser ajustada ao neutro a cada volta. Configuração final: 4076/4076 passos, 7 RPM (`8ad2700`, `459184a`) |
| R1 | Reteste das esteiras depois do acabamento | 17/11/2026 | ⚠️ Parcial | 15 ciclos por esteira; falhas: A 5, B 3, C 4 (acerto de 73,3%, 33 de 45). Os produtos nem sempre caem no compartimento certo da roda (melhoria contínua). Tempos registrados iguais às referências de 04/11 (A 5513, B 4437, C 4086 ms) |
| B4 | Falta de energia dos periféricos (`sem_energia`) | 16/11/2026 | ✅ Testado | Funcionalidade testada na bancada (card #80). Queda durante uma entrega, sem débito, sem registro separado |
| I1 | Integração das esteiras A+B+C na base | até 05/11/2026 | ✅ Aprovado | Entregas consistentes; sem perda de conexão nem reinício do Uno ou do ESP32. Quantidade de entregas não informada |
| T1 | Tempo de entrega por esteira, na base | 04/11/2026 | ✅ Medido | A 5513 ms (aceito como referência), B 4437 ms, C 4086 ms |
| P1 | Produtos comprados nas esteiras e na roda | 12/11/2026 | ⚠️ Parcial | B passa para a principal; A e C nem sempre. A roda gira menos que deveria e o produto nem sempre cai no compartimento certo |
| I2 | Integração total do projeto, com o CX9240 | 19/11/2026 | ✅ Aprovado | Sem falhas: pedido no navegador → servidor → broker → ESP32 → Uno → esteira certa, confirmação do sensor, estoque no dashboard e registros em `estoque_hist`/`eventos_hist` no CX9240. Roda separadora realinhada ao neutro a cada ciclo |
| V1 | Validação final do sistema integrado | 19/11–08/12/2026 | ✅ Aprovado | 200 ciclos, 87% das entregas confirmadas pelo sensor (6,25 cm/s em média), sem débito sem confirmação. Falhas: peça caindo da A (resolvido com a guia), sensor sem leitura, motor sem acionar (timeout → ERRO). Tempos pedido → roda (10 por esteira, média ± desvio amostral): A 8,58 ± 1,32 s, B 7,69 ± 0,39 s, C 5,43 ± 0,30 s. Roda fora da contagem. Critério: nenhum débito sem confirmação física |
| M2 | Montagem final na base — esteiras A, B e C | 28/10–03/11/2026 | ✅ Aprovado | A: 10 entregas, 4650–5000 ms (28/10). B: 10 entregas de cada esteira (A e B), 5000–6000 ms (29–30/10). C: 10 entregas, 4103–5069 ms (03/11). Sem mudança de código; peça improvisada |
| — | Plano B (Simulador) | 25/08/2026 | ✅ Aprovado | Frontend + Simulador validados sem hardware físico |

---

## Diário de bancada

Em ordem cronológica (o mais recente no fim).

### 25/08

- `TIMEOUT_ENTREGA` ajustado de 8 s → **12 s** preliminarmente (peça chegava no sensor mas não saía da esteira secundária)
- Adicionado `publicarEstoque()` em `setup()` e `CMD:RESET` para sincronizar LCD ↔ Dashboard
- Divisor 1k/2kΩ + GND comum confirmados como críticos para UART Uno↔ESP32

### 26/08

- Introduzida automação de validação de infraestrutura (`docs/testes/validacoes/validar_infra.ps1`) e checklist de rede/infra correspondente
- Sistema ainda opera com **broker local (Mosquitto)**; conexão com **broker remoto (HiveMQ Cloud)** planejada para rodada futura (Teste 6), condicionada à consolidação da esteira A

### 27–28/08

- `TIMEOUT_ENTREGA` recalibrado para **9 s** (`TIMEOUT_ENTREGA = 9000` + `TEMPO_SAIDA_ESTEIRA_MS = 3000`) após validação com esteira A física (travessia ~5 s até o sensor + 3 s de saída cabem com folga em 9 s). Aprovado com recuperação via `CMD:RESET`.
- Separação de tópicos de status (`dataflow/status` para gateway ESP32 e `dataflow/status/server` para backend Node.js), eliminando conflito de sobrescrita de mensagem retained.
- Estoque retained em `dataflow/estoque` aprovado: Dashboard sincroniza imediatamente no carregamento inicial e reconexões.
- Rejeições explícitas de comando (`peca_invalida`, `ocupado`, `comando_desconhecido`) e tolerância a payloads malformados validadas no gateway ESP32.

### 01/09

- **Sensores das Esteiras Adicionais (B e C):** Realizado o teste e calibração prévia dos sensores reflexivos infravermelhos (TCRT5000) de topo e junção destinados às esteiras B e C, garantindo detecção e resposta digital estável (LOW/HIGH) antes da montagem mecânica completa (`B0.2`).
- **Robustez e LWT do Gateway:** Queda de alimentação/desconexão física do ESP32 dispara publicação do LWT `{"type":"gateway","status":"offline"}` em `dataflow/status` e badge vermelho no Dashboard; religamento do ESP32 restabelece status `online` automaticamente sem necessidade de reload manual.
- **Reconexão do Broker:** Queda e reinicialização do broker Mosquitto restauram a conexão do ESP32 e do Servidor Node.js, preservando mensagens com flag retained (`dataflow/estoque` e `dataflow/status`).
- **Rejeições Explícitas e Resiliência da FSM:** Injeção direta via MQTT dos cenários `ocupado`, `peca_invalida`, `comando_desconhecido` e JSON malformado tratadas com resposta explícita pelo ESP32 e sem travamento da FSM do Arduino Uno.
- **Teste 3 Puro (MQTT Box):** Validado e aprovado via cliente MQTT externo (MQTT Box / Explorer), formalizando a evidência de controle remoto desacoplada da interface web.
- **Teste 5 (Esteiras A + B):** Mantido como `⬜ Pendente` / `Blocked` aguardando a disponibilização do segundo módulo IRF520 na bancada física.
- **Teste 6 (HiveMQ Cloud):** Mantido como `⬜ Pendente` em Backlog como stretch goal.

### 02/09

- **Teste 6 (HiveMQ Cloud) — Parcialmente Validado:** Conexão TLS/8883 estabelecida com sucesso tanto no ESP32 (`WiFiClientSecure` + `setCACert`) quanto no Node.js (`mqtts://` + opções TLS). Tópicos retained (`dataflow/estoque`, `dataflow/status`) sincronizam corretamente. Comando via MQTT Box remoto (desacoplado do Dashboard) validado.
- **Dashboard E2E Remoto (Pendente):** Tentativa de validação end-to-end via Dashboard ficou bloqueada por questões de firewall corporativo; equipe abortou ajuste temporário. Itens **Bloco 4** (Dashboard E2E remoto) e **Bloco 5** (LWT offline/online remoto, reconexão Wi-Fi, reinício Node.js) ficaram pendentes para 03/09.
- **Teste 5 (Esteiras A + B):** Permanece `⬜ Blocked` aguardando segundo módulo IRF520 MOSFET.

### 03/09

- **Fix de Rejeição de Comandos:** Corrigido bug crítico onde comandos inválidos (ex.: `CMD:PECA:Z`) ou rejeitados pelo gateway (ex.: `peca_invalida`, `sem_estoque`) apareciam como "Comando enviado" no histórico do Dashboard. Causa raiz dupla: (1) `server.js` emitia evento `comando` para **todas** as mensagens do tópico `dataflow/comandos/pub`, independente do campo `status`; (2) `app.js` adicionava entradas de histórico **antes** da confirmação do servidor (optimistic UI sem rollback). Solução: `server.js` agora inspeciona `msgJson.status` e roteia `'rejeitado'` para evento `comando_erro` separado; `app.js` só adiciona histórico após receber confirmação via Socket.IO. Validação pendente de execução (roteiro de hoje).
- **Teste 6 (HiveMQ Cloud) — Validação Completa Pendente:** Blocos 4 e 5 (Dashboard E2E remoto, LWT/reconexão remota) aguardando execução conforme roteiro de 03/09, condicionado à resolução do firewall ou ambiente de rede alternativo.
- **Teste 5 (Esteiras A + B):** Permanece `⬜ Blocked` aguardando hardware.

### 08–12/09

- **Teste 5 (Três Esteiras A+B+C) — CONCLUÍDO:** Hardware adicional (2º/3º driver IRF520 + motores + sensores TCRT5000 de topo/junção para B e C) integrado com sucesso. Comando MQTT Box enviado com sucesso para peças B e C. Cenários de rejeição (timeout, comando inválido, `ocupado`, `sem_estoque`) replicados com sucesso seguindo o padrão validado para a esteira A. Calibração de sensores revalidada na montagem real. Ajuste mecânico das demais esteiras concluído. Card #9 → **Done**.
- **Subtarefa HiveMQ Cloud:** Permanece em `⬜ Pendente` como subtarefa — executar somente se Blocos 1–3 fecharem com folga (fecharam ✅). Blocos 4 e 5 (Dashboard E2E remoto, LWT/reconexão remota) ainda aguardando resolução de firewall ou ambiente de rede alternativo.
- **Spec Beckhoff CX9240:** Escopo definido como apenas especificação (sem implementação). Contrato de tópico/payload proposto em `arquitetura_mqtt.md` para validação cruzada com o agente do Beckhoff.
- **Tarefas mecânicas restantes:** Base MDF, soldagem/fiação, pintura e estética do protótipo.

### 15/09 (Roteiro Semana 5)

- **Roteiro da semana elaborado:** `docs/testes/roteiros/semana_05_15-19_setembro.md` criado. Foco: verificação de solda dos módulos IRF520 (B/C), conclusão da subtarefa HiveMQ Cloud (Teste 6 — Blocos 4 e 5), diagrama elétrico consolidado e avanço na spec de persistência DB para integração com Beckhoff CX9240.
- **Teste 6 (HiveMQ Cloud):** Permanece como subtarefa de alta prioridade, condicionada à resolução do firewall/ambiente de rede alternativo. Bloco 1 (solda IRF520) deve ser aprovado antes de sua execução.
- **Beckhoff CX9240 (Historiador SQLite) — CONCLUÍDO:** Projeto TwinCAT 3 (`CX9240_DataFlowInventory`) comissionado no RT Linux ARM64 do Beckhoff CX9240. TF6701 assina `dataflow/estoque` e `dataflow/eventos`, e TF6420 em SQL Expert Mode grava transacionalmente no SQLite local (`/var/lib/dfi/historian.db`, WAL mode) preenchendo as tabelas `estoque_hist` e `eventos_hist`. Validado de ponta a ponta com o simulador `DataFlowInventory` (`MQTT_PUBLISH=true`).
- **Avanços Mecânicos e Soldagem:** Realizados avanços estruturais na fixação e alinhamento mecânico das esteiras B e C na bancada. A etapa de soldagem dos drivers IRF520 e medições elétricas foi replanejada para a rodada seguinte por restrição de tempo.
- **Scripts e CI/CD Validados (Sprint 5 / Bloco 5):** Criação e aprovação multiplataforma dos scripts de automação (`setup.sh`/`setup.ps1`, `validate-env.sh`/`validate-env.ps1`, `precommit-checks.sh`/`precommit-checks.ps1`), workflow GitHub Actions e remoção dos arquivos `node_modules` órfãos do cache Git.
- **Validação Nó Historiador Beckhoff CX9240 (15/09):** O projeto TwinCAT 3 no CX9240 (`CX9240_DataFlowInventory`) foi comissionado com sucesso no RT Linux ARM64. O CLP assina os tópicos `dataflow/estoque` e `dataflow/eventos` via TF6701 e grava no banco local SQLite (`/var/lib/dfi/historian.db`, WAL mode) via TF6420 em SQL Expert Mode, preenchendo as tabelas `estoque_hist` e `eventos_hist`. Validação de ponta a ponta executada contra o simulador `DataFlowInventory` com `MQTT_PUBLISH=true`, comprovando a persistência autônoma das variáveis de estoque (`pecaA`, `pecaB`, `pecaC`) e logs operacionais.
- **Avanços Mecânicos e Soldagem (15/09):** Realizados avanços na fixação e alinhamento mecânico das esteiras B e C na bancada. A etapa final de soldagem e testes elétricos dos módulos IRF520 foi replanejada para a rodada seguinte devido à restrição de tempo.

### 16/09 (Sprint 5 — Continuidade e Frentes Paralelas)

- **Continuidade de Hardware:** Continuidade e verificação elétrica dos módulos MOSFET IRF520 das esteiras B e C (Bloco 1 do roteiro).
- **Trabalho Paralelo:** Execução da transição do broker (HiveMQ Cloud Teste 6.3 E2E remoto sob rede 4G sem bloqueio de porta 8883) e integração física da roda de separação de 3 compartimentos.

### 19/09 (HiveMQ Cloud + CX9240 com o sistema real)

- **Validação Integrada HiveMQ Cloud + CX9240 com Sistema Real (19/09):** Realizada a migração e validação de ponta a ponta com o broker remoto HiveMQ Cloud. Resolvido o erro de autorização no servidor Node.js através da padronização das credenciais em `server/.env`. O CLP Beckhoff CX9240 foi conectado à internet via ICS do Windows (DNS `8.8.8.8` e saída TCP 8883), recebendo telemetria real dos sensores e acionamentos físicos das esteiras via MQTT TLS e gravando com sucesso nas tabelas de histórico SQLite locais. O fluxo completo (Arduino Uno/ESP32 → HiveMQ Cloud → Node.js/Dashboard → Beckhoff CX9240/SQLite) foi testado e homologado com sucesso.

### 22–23/09

- **Problema 1 (MQTT rc=-2 — HiveMQ Cloud):** Quarta recorrência do bloqueio de firewall corporativo (02/09, 03/09, 15/09, agora 22-23/09). WiFi conectado com sucesso, mas TCP/TLS na porta 8883 falha. Broker local (Mosquitto/1883) validado como funcional. Mitigação: validação via hotspot 4G agendada; documentação em `troubleshooting_bancada_22-23_09.md`.
- **Problema 2 (Esteiras B/C fracas):** Após soldagem das placas de passagem IRF520, motores B/C apresentam velocidade/potência reduzida. Hipótese principal: queda de tensão nos novos cabos (comprimento/bitola vs. jumpers originais). Secundárias: solda fria, dano térmico do MOSFET, fonte sobrecarregada. Diagnóstico estruturado documentado. Mitigação em curso: aquisição de 2 expansores 110/220V→5V (alimentação dedicada, já prevista no diagrama elétrico).
- **Gap de documentação resolvido:** tabela de troubleshooting desdobrada para cobrir tanto broker local (1883) quanto Cloud (8883/TLS).

### 29/09–01/10 (Semana 7)

- **Desbaste mecânico e falha de acionamento B/C (29/09; atualizado em 03/10):** desbaste concluído nas três esteiras. B e C voltaram a acionar; entrega ótima e timeout até `ERRO` funcionam com o firmware anterior à v3.0, que estava correto. A falha era elétrica: módulo IRF520 e motor da C defeituosos; a partida travava todo o sistema. Módulo e motor foram trocados; **provisoriamente, C usa o módulo da A**. Ver Semana 7, seção 4.2.1.
- **Burn-in (S1–S7):** Segue agendado para 30/09–02/10, condicionado ao diagnóstico de B/C. Durante o burn-in, observar os dashboards Grafana em paralelo (latência p50/p95/p99, reconexões, quedas do gateway) quando o stack de observabilidade estiver validado.
- **Telemetria Prometheus/Grafana (Card #25):** Implementação entregue (`GET /metrics`, stack Docker, 3 dashboards, testes sem Docker). **Não validado:** execução real do stack. Pendências: rodar `scripts/observability-smoke.ps1` após instalar o Docker e conferir no Grafana as cores dos painéis, as legendas dos state-timelines e se os gráficos de latência mostram lacunas (e não zeros) quando não há tráfego.
- **Deployment Guide (Card #22):** `docs/DEPLOYMENT.md` criado em versão inicial; falta executá-lo do zero em máquina limpa.
- **Telemetria Prometheus/Grafana (Card #25) — Concluída (01/10/2026):** o stack foi validado (smoke test e conferência dos painéis) e as capturas dos dashboards foram anexadas ao card. Esta observação substitui o "Não validado" e as pendências de 30/09, e o burn-in pode observar os dashboards Grafana em paralelo.

### 13/10 (firmware v3.0 em bancada)

- **Firmware Uno v3.0 — validado em bancada (13/10/2026):** a equipe confirmou sucesso nos itens 1.1–1.11 e no Bloco 2; as esteiras B e C foram testadas com o firmware novo e estão funcionando. Não foram fornecidos valores de medições de tempo/PWM nem evidências para declarar o Bloco 3 (A+B+C e calibração) concluído. Registro detalhado: [`semana_08_05-09_outubro.md`](roteiros/semana_08_05-09_outubro.md).
- **Bancada — esteiras B e C (atualização 13/10/2026):** o registro de 03/10 (no bloco de 29/09–01/10, acima) descreve os testes com firmware anterior. Em 13/10, a equipe confirmou que B e C foram testadas e estão funcionando com firmware v3.0. A medição de tempo topo → junção e a calibração conjunta permanecem pendentes; ver roteiro da Semana 10.
- **Histórico — Firmware Uno, pendências registradas em 02/10/2026 (substituídas pelos resultados de 13/10; calibração e A+B+C continuam abertas):** a compilação dos 4 sketches foi verificada com `arduino-cli` (procedimento em `docs/CI-CD.md`), mas o comportamento não foi testado em hardware. Ao voltar à bancada: (1) calibrar o PWM da esteira C (`VELOCIDADE_ESTEIRA_C`, inicial 140), medindo o tempo topo → junção, que deve ficar próximo ao de A e B (~5 s) e bem abaixo dos 12,5 s do timeout; (2) provocar o timeout de 12,5 s (com peça no topo, impedindo-a de chegar à junção) e conferir `ERRO`, motor desligado e estoque intacto; (3) iniciar um pedido com o sensor de junção já bloqueado e confirmar que o estoque não é debitado sem uma passagem; (4) executar antes o diagnóstico B/C do roteiro da Semana 7, ainda não realizado.

### 28/10 (Semana 11 — montagem final na base)

- **Esteira A na base:** primeira esteira fixada na estrutura final; **10 entregas com sucesso**, tempo de entrega entre **4650 e 5000 ms**, sem falha. Bate com a calibração de 21/10 (A: ~4950 ms, PWM 245 / kick 180 ms): a montagem na base não alterou o comportamento. Nenhuma mudança de firmware ou de parâmetros; só a mecânica da base mudou.
- **Peça usada:** improvisada. A peça impressa em 3D ainda não foi verificada (Bloco 4 do roteiro).
- **Display:** o OLED ainda não chegou (previsto para 29–30/10); reteste B3 pendente.
- **Sem avanço em 26–27/10:** as atividades previstas para segunda e terça (revisão da bancada e montagem do conjunto) não foram executadas; B e C na base, integração total e peças 3D ficaram concentradas em 29–30/10. Ver [roteiro da Semana 11](roteiros/semana_11_26-30_outubro.md).

### 29–30/10 (Semana 11 — esteira B na base)

- **Esteira B na base:** montada na estrutura final e testada.
- **Entregas de A e B:** 10 entregas de cada esteira, com tempo de entrega considerado aceitável pela equipe, entre **5000 e 6000 ms**. É mais que os 4650–5000 ms da esteira A em 28/10; o intervalo de cada esteira separada não foi registrado e entra na Semana 12.
- **Sem mudança** de firmware ou de parâmetros; peça improvisada (as peças impressas em 3D ainda não foram usadas).
- **Display OLED:** recebido em 03/11; teste na Semana 12 (reteste B3).
- **Não executado na Semana 11** (transferido para a [Semana 12](roteiros/semana_12_03-06_novembro.md)): esteira C na base, integração total A+B+C, peças 3D, separador automático no hardware e reteste do display OLED.

### 03/11 (Semana 12 — esteira C na base e display OLED)

- **Esteira C na base:** integrada com sucesso; **10 entregas**, com tempos entre **4103 e 5069 ms** (amostras: 4652, 4230, 4103, 4365 e 5069 ms), dentro da calibração de 21/10 (~4530 ms). Com isso, **A, B e C estão montadas na base e aprovadas**.
- **Display OLED (reteste B3):** testado com sucesso na bancada.
- **Separador:** a roda se move, mas gira menos que o esperado. Em 03–04/11, com mudanças na elétrica (fonte de 12 V dedicada ao motor de passo) e no firmware (`SEPARADOR_RPM` 10 → 5, `c54776c`), o comportamento se manteve: cerca de **metade** do giro esperado. Um fator fixo de 2, que não muda com a velocidade, aponta para a relação passos × ângulo (passos por volta do motor ou transmissão eixo → roda), não para perda de passos. Teste do eixo × roda no Bloco 4 do [roteiro da Semana 12](roteiros/semana_12_03-06_novembro.md).

### 04/11 (Semana 12 — separador e tempos por esteira)

- **Separador:** com `SEPARADOR_PASSOS_POR_VOLTA` 4076 e `SEPARADOR_PASSOS_BIBLIOTECA` 4096 (`99786b7`) e `SEPARADOR_RPM` 10, **a volta completa fecha na marca** e a roda se prepara **a tempo de receber as peças**. O valor é o medido em bancada; a origem física do fator 2 não foi identificada.
- **Tempos de entrega por esteira:** A **5513 ms**, B **4437 ms**, C **4086 ms**. A é a mais lenta, cerca de 560 ms acima da calibração de 21/10 (~4950 ms); todas bem abaixo do prazo de 12,5 s.

### 05/11 (Semana 12 — acabamento)

- **Integração A+B+C:** feita; entregas consistentes, sem perda de conexão e sem reinício do Uno ou do ESP32.
- **Decisão da equipe:** o transporte não usará peças impressas em 3D; os produtos serão feitos à mão.
- **Em andamento:** acabamento da elétrica e fixação da roda separadora no motor de passo. Para finalizar, falta o acabamento da base e dos cabos.

### 05–06/11 (Semana 12 — roda fixada; encerramento registrado em 09/11)

- **Roda separadora:** fixada no motor de passo; **giro e posições testados** com a roda acoplada.
- **Motor de passo:** versão de 12 V, em fonte de 12 V dedicada.
- **Esteira A:** o tempo de 5513 ms (04/11) foi aceito pela equipe como referência na base.
- **Não concluído na Semana 12** (transferido para a [Semana 13](roteiros/semana_13_09-13_novembro.md)): produtos feitos à mão, acabamento da elétrica, da base e dos cabos, e integração total do projeto.

### 10–12/11 (Semana 13 — roda na base e CONIC)

- **Roda separadora:** montada na base, junto do fim da esteira principal. Fotos do protótipo montado (10/11) em [`img/prototipo/`](../../img/prototipo/).
- **Produtos:** comprados prontos, no lugar dos feitos à mão (decisão da equipe). Falta testá-los em operação.
- **CONIC:** o trabalho foi apresentado com sucesso. Fotos do protótipo em `img/prototipo/` e vídeo de teste de bancada com o dashboard na [release de mídia](https://github.com/MatheusNespolo/DataFlowInventory/releases/tag/midia-conic-2026).
- **Próximo passo:** teste dos produtos em operação e integração total do projeto, previstos para 13/11. Acabamento da elétrica, da base e dos cabos sem registro de conclusão.

### 12/11 (Semana 13 — teste dos produtos comprados)

- **Passagem para a esteira principal:** os produtos **A e C nem sempre passam** da esteira secundária para a principal; a B passa. Ajustes mecânicos serão necessários.
- **Roda separadora:** gira menos que deveria, e a esteira principal nem sempre entrega o produto no compartimento certo. A equipe vai corrigir por ajuste fino das configurações e testes empíricos (Bloco 1b do [roteiro da Semana 13](roteiros/semana_13_09-13_novembro.md)). Em 04/11, sem a roda montada na base, a volta completa fechava na marca.
- **Integração total:** adiada para 13/11, depois dos ajustes, já com o CX9240.

### 13/11 (Semana 13 — encerramento registrado em 17/11)

- **Sem registro de bancada.** Ajuste de A e C, ajuste fino da roda, acabamento e integração total transferidos para o [roteiro da Semana 14](roteiros/semana_14_16-20_novembro.md).

### 16/11 (Semana 14 — falta de energia e calibração da roda)

- **Falta de energia dos periféricos (B4, card #80):** a funcionalidade que informa a queda de energia foi testada na bancada. A queda durante uma entrega (sem débito) não foi registrada separadamente.
- **Roda separadora, 7 RPM:** na primeira volta, todos os produtos caem nos compartimentos certos; a equipe avalia que a roda perde menos passos. Nas voltas seguintes, a marca da roda vai se afastando da marca da base.
- **Roda separadora, 6 RPM:** a roda fica muito fora das posições.
- **Configuração adotada para seguir a calibração** (`2a1f775`, 17/11): `SEPARADOR_PASSOS_POR_VOLTA` 4076 → **4096** e `SEPARADOR_RPM` 10 → **7**. Um desvio que cresce a cada volta é compatível com passos por volta errados (4096 contra os 4076 medidos em 04/11 somam cerca de 1,8° por volta); o Bloco 1 do [roteiro da Semana 14](roteiros/semana_14_16-20_novembro.md) separa essa causa da perda de passos.
- **Próximo passo (17/11):** acabamentos e fechamento da calibração.

### 17/11 (Semana 14 — acabamento, reteste e fim da calibração; registrado em 18/11)

- **Roda separadora:** com 7 RPM, tanto 4096 quanto 4076 passos por volta ficaram mais próximos do esperado, mas ainda perdem alguns passos por volta. A **calibração e os testes com a roda foram interrompidos** com resultado **razoável**; a roda **deve ser ajustada ao neutro a cada volta**. Configuração final: `SEPARADOR_PASSOS_POR_VOLTA` e `SEPARADOR_PASSOS_BIBLIOTECA` 4076, `SEPARADOR_RPM` 7 (`8ad2700`, `459184a`).
- **Acabamento:** fiação organizada, motor de passo em fonte de 12 V dedicada com GND comum, cabos do I²C e da serial afastados dos motores; acabamento da base e dos cabos concluído.
- **Passagem de A e C para a esteira principal:** ajuste mecânico concluído.
- **Reteste das esteiras (15 ciclos cada):** falhas A **5**, B **3**, C **4**; os produtos nem sempre caem no compartimento certo da roda separadora (melhoria contínua em andamento). Tempos registrados iguais às referências de 04/11.
- **Tempo junção → fim da esteira principal:** marcado como feito no roteiro; o valor não foi registrado.

### 18/11 (Semana 14 — sem bancada)

- **Sem bancada de testes.** O dia fica para melhorias de acabamento. **Integração geral** prevista para **19/11**, com foco total.

### 19/11 (Semana 14 — integração total com o CX9240)

- **Integração total (I2): aprovada sem falhas.** Sistema completo: três esteiras, roda separadora na base, produtos comprados, display, dashboard, broker e historiador no CX9240. A roda foi realinhada ao neutro a cada ciclo.

### 19/11–08/12 (validação final e ajustes feitos durante ela)

- **Guias laterais** instaladas nas esteiras, para as peças não saírem do curso (na A a peça caía para fora).
- **Roda separadora modificada**, com nova tentativa de calibração do giro do motor de passo; o código está no GitHub.
- **Validação final (V1):** 200 ciclos completos (pedido publicado no broker → ciclo → peça nas esteiras → confirmação do sensor); 87% confirmados. Tempos em segundos, do pedido até a chegada à roda:

| Medição | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Média ± desvio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 8,39 | 7,72 | 7,60 | 7,51 | 10,68 | 7,78 | 7,85 | 10,69 | 7,65 | 9,92 | 8,58 ± 1,32 |
| B | 7,98 | 7,73 | 8,01 | 7,20 | 7,93 | 7,29 | 7,32 | 7,37 | 8,37 | 7,68 | 7,69 ± 0,39 |
| C | 5,51 | 5,76 | 5,28 | 5,38 | 6,00 | 5,24 | 5,12 | 5,18 | 5,15 | 5,66 | 5,43 ± 0,30 |

### 08/12 (banca)

- **Apresentação à banca, com sucesso.** Observações: persistência do estoque no próprio Arduino (card [#38](https://github.com/MatheusNespolo/DataFlowInventory/issues/38)) e o uso de dois microcontroladores ([`ARCHITECTURE.md` §2.1.1](../ARCHITECTURE.md#211-por-que-dois-microcontroladores)).
- **Registrado em 09/12:** os motores das esteiras são alimentados por fonte chaveada de 5 V / 6 A; a documentação anterior dizia 12 V.
