# Conclusão do projeto: documentação, artigo e painel (design)

**Data:** 09/12/2026 · **Aprovado por:** Matheus Nespolo (conversa de 09/12/2026)

## Intenção

O projeto foi apresentado à banca em **08/12/2026**, com sucesso. Antes de voltar a aplicar inovações (ex.: CX9240), o repositório precisa contar a história completa até a banca: resultados, conclusão, respostas às observações da banca e o "painel" (README, site, board e artigo) coerente entre si. Não há mais entrega formal do artigo; a versão do repositório é o registro único e atualizado.

## Objetivos

- Registrar a validação final e a integração total (I2, 19/11) como resultados oficiais.
- Responder às duas observações da banca: persistência do estoque no Arduino e uso de dois microcontroladores.
- Ter **um único artigo** no repositório, no modelo da revisão final dos orientadores, agregando as informações da revisão, da apresentação e do repositório.
- Atualizar README, CHANGELOG, `resultados.md`, ARCHITECTURE e o site de apresentação com os mesmos números.
- Revisar o board (Project #3) card a card, em conversa com o usuário.

## Não-objetivos

- Nenhuma mudança de firmware, servidor, ESP32 ou simulador (a EEPROM é trabalho futuro).
- **Não criar** card de "arquitetura com um único microcontrolador" (decisão do usuário).
- Não refazer a apresentação (.pptx) nem os vídeos.
- Não mexer no repositório TwinCAT nem na feature HMI (pausada).

## Anti-objetivos

- Números divergentes entre artigo, README, site e `resultados.md`.
- Apresentar "baixo custo" como diferencial (decisão do usuário: retirar).
- Inventar dados que a equipe não mediu.

## Fontes e fatos estabelecidos

| Fato | Fonte |
|---|---|
| Integração total I2 com o CX9240, 19/11/2026: **aprovada sem falhas**, homologada com zeramento/realinhamento manual da roda a cada ciclo | usuário; artigo revisado §5.3 |
| Ajustes entre 19/11 e 08/12: **guias** nas esteiras (peças saíam do curso), **modificação da roda separadora**, nova tentativa de calibração do giro do motor de passo; código local e no GitHub | usuário |
| **Validação final** (entre 19/11 e 08/12; guias instaladas durante ela, após as quedas na A): **200 ciclos, 87% entregas confirmadas pelo sensor**, a 6,25 cm/s em média; tempo do pedido **até a peça chegar à roda**; roda **não** entrou na contagem | apresentação (slides 18–19 e notas) + usuário |
| Falhas (13%): peça caindo da esteira A (resolvido com a guia), sensor sem leitura, motor sem acionar (timeout → ERRO); nenhum débito sem confirmação física | apresentação, nota do slide 19 |
| Tempos por esteira, 10 medidas (s): A 8,39 7,72 7,60 7,51 10,68 7,78 7,85 10,69 7,65 9,92 → **8,58 ± 1,32**; B 7,98 7,73 8,01 7,20 7,93 7,29 7,32 7,37 8,37 7,68 → **7,69 ± 0,39**; C 5,51 5,76 5,28 5,38 6,00 5,24 5,12 5,18 5,15 5,66 → **5,43 ± 0,30** (desvio amostral) | apresentação, slide 20 |
| Montagem final (28/10–03/11): 30 entregas sem falha, 4,1–6,0 s do pedido ao **sensor da junção** | `resultados.md` (M2), artigo |
| Reteste da roda R1 (17/11): 73,3% de acerto (33/45) | `resultados.md`, artigo |
| Custo dos materiais: **R$ 1.427,60**, 15 itens; esteiras R$ 863,00 (~60%); CX9240 é do laboratório e não entra | apresentação, slide 21 |
| Motores das esteiras em **5 V** (fonte chaveada 5 V 6 A); motor de passo 28BYJ-48 em 12 V com fonte própria | usuário + apresentação |
| Esteira principal de **acrílico 55 cm**; três secundárias de **MDF 35 cm** | usuário + apresentação |
| Testes do firmware no PC: **103** (`TESTE(` em `test/firmware_uno/*.cpp`, 09/12) | repositório |
| Passos do separador: código inicial usava 2038/2048 (passo completo); `99786b7` mudou para 4076/4096 | git |
| EEPROM: card **#38** "Firmware: persistir o estoque na EEPROM do Uno" já está no Backlog | board |
| Banca: 08/12/2026; CONIC-SEMESP em novembro de 2026 | usuário; artigo |

## Abordagens consideradas (artigo)

1. **Editar o .docx revisado pelos orientadores** (escolhida). Mantém o modelo e a formatação ABNT já ajustados (Quadros/Tabelas, bordas, "Fonte:"). Texto azul/verde passa a preto, comentários resolvidos são removidos.
2. Remontar um .docx do zero: perde a formatação que os orientadores acertaram.
3. Versão Markdown em paralelo: duplica conteúdo, contra a regra "cada informação em um lugar" de `docs/README.md`.

## Design

### A. DataFlowInventory (branch `docs/conclusao-projeto`, um PR)

**A1. Artigo** `docs/artigo/Artigo_TCC_Data_Flow_Inventory.docx`, a partir de `Artigo_TCC_Data_Flow_Inventory_rev_Tatiani_Jorge.docx`:
- Cores de revisão → preto; comentários removidos; sem marcas de revisão.
- Retirar "baixo custo" do resumo/abstract e onde for diferencial; incluir a **tabela de custo** como informação (nova Tabela), com nota de que o CX9240 é do laboratório.
- §3.1: principal de acrílico 55 cm, secundárias de MDF 35 cm (resolve o comentário 35/36 cm; conferir medidas citadas).
- §3.2: fonte de 5 V dos motores das esteiras; §5.4 (limitações): IRF520 não é de nível lógico (RDS(on) especificado com VGS = 10 V), em 5 V no gate conduz parcialmente; possível causa do PWM mínimo alto e das diferenças entre esteiras.
- §4: confirmar que o código inicial usava 2 048 passos (fato do git); parágrafo curto sobre **por que dois microcontroladores** (resumo da seção de A2); ajustes pós-19/11 (guias, roda modificada).
- §5: nova subseção/tabela da **validação final** (200 ciclos, 87%, causas das falhas) e Tabela de tempos com as 10 medidas, média e desvio padrão, em segundos com 1–2 casas, explicando que medem pedido→roda (diferente da Tabela de montagem final, pedido→junção). Explicar a coluna "Referência (04/11)" ou removê-la se não agregar.
- §5.3: hipótese para 6 rpm pior que 7 rpm, marcada como hipótese; critério de aprovação da I2 explícito.
- §5.3/§6: registrar a apresentação à banca em 08/12/2026.
- §6 (trabalhos futuros): persistência do estoque na EEPROM do Uno (observação da banca).
- Referências: volume de SAHARA; AAMER (2021); canal e data dos vídeos do YouTube (pesquisar; se não encontrar, manter [s. d.] e registrar).
- Separador de milhares com espaço e terminologia "roda separadora" mantidos.
- O "Projeto de pesquisa - Final.docx" permanece como histórico.

**A2. `docs/ARCHITECTURE.md`**: seção "Por que dois microcontroladores" — controle determinístico (Uno: FSM, interrupções, watchdog 2 s) isolado da rede (ESP32: Wi-Fi/TLS/MQTT, reconexões de segundos); Uno em 5 V como sensores e IRF520; 2 KB de RAM do Uno insuficientes para Wi-Fi/TLS; padrão controlador + gateway de borda da automação industrial; contrato serial JSON permite trocar cada lado (o simulador prova). Custos da escolha: segundo firmware, divisor resistivo, mais um ponto de falha. Citar a persistência do estoque (card #38). Corrigir 12 V → 5 V nos motores das esteiras (também em `DEPLOYMENT.md`, `INTEGRATION_GUIDE.md` e onde mais aparecer).

**A3. `docs/testes/resultados.md` e `docs/testes/roteiros/semana_14_16-20_novembro.md`**: estado atual em 08/12; I2 aprovada; ajustes pós-18/11; validação final (V1) com os tempos; banca 08/12. Fechar o roteiro da Semana 14.

**A4. `docs/CHANGELOG.md`**: fechar `[Não publicado]` como `[Marco 9] — Conclusão do projeto (banca 08/12/2026)`.

**A5. `README.md`**: seção curta "Resultados e conclusão" (números da validação, integração CX9240, banca) e "Próximos passos" atualizados (roda com sensor home, EEPROM #38, RFID, ensaios de longa duração, pedidos com várias peças); contagem de testes 103.

### B. dataflow-inventory-site (branch própria, um PR)

- Seção de resultados: 200 ciclos/87%, tempos por esteira, integração total com o CX9240, banca 08/12.
- CX9240/historiador SQLite na arquitetura.
- 88 → 103 testes.
- Conferir com `npm run build` (seguir `AGENTS.md`: ler a doc do Next.js em `node_modules/next/dist/docs/` antes de mexer no código).

### C. Board (Project #3), em conversa

- Depois dos arquivos. Perguntar card a card sobre andamento; proposta inicial: #66, #65, #8, #9 → Done; #24, #25, #23 a discutir; #38 permanece no Backlog. Nenhum card novo sem pedido.
- Aplicar com `gh` (instalado e autenticado).

## Restrições

- Commits só quando o usuário pedir; pathspec explícito; `git show --stat` depois. Trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Nenhuma credencial, e-mail ou dado sensível em arquivos públicos.
- Arquivo da revisão (Downloads) e apresentação (D:\GP\TCC) são apenas lidos.
- O .docx é editado por script (XML do pacote), validado reabrindo o arquivo e extraindo o texto.

## Fica a cargo do executor

- Redação exata dos parágrafos, mantendo a linguagem dos textos existentes.
- Numeração final de tabelas/quadros após inserir as novas.
- Como apresentar os dois ensaios de tempo sem confundir o leitor.

## Fechamento da sessão

Ao final, um resumo de conclusão para o usuário seguir para outro tópico em outra sessão.
