# Conclusão do projeto — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fechar a documentação do DataFlowInventory após a banca de 08/12/2026: artigo único no repositório, resultados, conclusão, respostas à banca, README, site e board coerentes.

**Architecture:** Só documentação. Um branch/PR no DataFlowInventory (`docs/conclusao-projeto`, já criado a partir de `main` 1a2e7ce) e um branch/PR no `dataflow-inventory-site`. O artigo é o .docx da revisão dos orientadores editado por script Python (stdlib `zipfile` + `xml.etree`), sem bibliotecas externas.

**Tech Stack:** Markdown, Word OOXML via Python 3.14 (stdlib), Next.js (site), `gh` CLI (board).

**Spec:** `docs/superpowers/specs/2026-12-09-conclusao-projeto-design.md` (a seção "Fontes e fatos estabelecidos" é a única fonte dos números).

## Global Constraints

- Números só da tabela "Fontes e fatos estabelecidos" do spec; nada inventado.
- "baixo custo" não aparece como diferencial em nenhum arquivo alterado; o custo aparece como informação (R$ 1.427,60).
- Motores das esteiras: **5 V**. Motor de passo: 12 V, fonte própria. Esteira principal acrílico 55 cm; secundárias MDF 35 cm.
- Testes do firmware: **103**.
- Separador de milhares com espaço no artigo (4 950 ms); vírgula decimal.
- Terminologia: "roda separadora".
- Sem card novo de "um único microcontrolador".
- Arquivos de origem só leitura: `C:\Users\matheusn\Downloads\Artigo_TCC_Data_Flow_Inventory_rev_Tatiani_Jorge.docx`, `D:\GP\TCC\DataFlowInventory_Apresentacao_TCC.pptx`.
- Scripts auxiliares ficam no scratchpad, nunca no repositório; Python com `-I -X utf8`.
- Commits com pathspec explícito, `git show --stat` depois, trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Push e PR só ao final, com o usuário.
- Toda mudança de doc ganha entrada no CHANGELOG (Task 6).

## Review Focus

- Números divergentes entre artigo, README, site e `resultados.md` → Task 8 faz a varredura cruzada.
- Leitor confundindo os dois tempos (pedido→junção 4,1–6,0 s × pedido→roda 8,58/7,69/5,43 s) → cada menção nomeia o ponto final da medida.
- .docx corrompido ou abrindo com comentários/cores de revisão → Task 1 valida reabrindo e contando comentários e cores.
- "12 V" restante associado às esteiras → grep na Task 4.
- Site quebrando no build → `npm run build` na Task 7.

---

### Task 1: Artigo — base limpa no repositório

**Files:**
- Create: `docs/artigo/Artigo_TCC_Data_Flow_Inventory.docx` (cópia da revisão)
- Scratch: `<scratchpad>/tools/docx_clean.py`, `<scratchpad>/tools/docx2txt.py` (já existe em sessão anterior; recriar se faltar)

- [ ] **Step 1:** Copiar a revisão para `docs/artigo/Artigo_TCC_Data_Flow_Inventory.docx`.
- [ ] **Step 2:** `docx_clean.py <in> <out>`: remove `word/comments*.xml`, as relações e o content-type deles, e `commentRangeStart/End`/`commentReference` do `document.xml`; troca `w:color` azul/verde de revisão (levantar os valores distintos de `w:color` primeiro e listar) por `000000` ou remove o atributo; remove `w:highlight` se houver. Preserva namespaces (registrar todos os prefixos do XML original antes de serializar, ou fazer as trocas por regex no texto do XML para não perder `mc:Ignorable`).
- [ ] **Step 3: Verificar.** Reabrir com `zipfile` (testzip() == None); `comments.xml` ausente; contagem de `commentReference` = 0; nenhuma cor de revisão restante; `docx2txt.py` produz o mesmo número de parágrafos que a revisão (375). Pedir ao usuário que abra no Word uma vez (o Word acusa arquivo corrompido se o XML estiver errado).
- [ ] **Step 4: Commit** `docs/artigo/Artigo_TCC_Data_Flow_Inventory.docx` — "docs(artigo): versão do repositório a partir da revisão dos orientadores".

### Task 2: Artigo — conteúdo

**Files:** Modify `docs/artigo/Artigo_TCC_Data_Flow_Inventory.docx`
**Interfaces:** Consumes o .docx limpo da Task 1. Produz o texto final que as Tasks 3–7 replicam.

Editar por script de substituição de parágrafos (`docx_edit.py`: encontra parágrafo por trecho único, substitui o texto mantendo o `w:pPr` e o `w:rPr` do primeiro run; insere parágrafo/tabela clonando um existente de mesmo estilo).

- [ ] **Step 1: Resumo/Abstract** — remover "de baixo custo"/"low-cost"; acrescentar a validação final (200 ciclos, 87% de entregas confirmadas); conclusão sem "acessíveis" como diferencial de custo (manter "acessíveis e abertas" só se não soar como custo — decisão do executor, sem "baixo custo").
- [ ] **Step 2: §3.1** — principal de acrílico 55 cm, secundárias de MDF 35 cm; corrigir as medidas citadas para não contradizer (se a medida 36 × 9 × 9 cm for da secundária, manter e dizer de qual).
- [ ] **Step 3: §3.2** — "fonte de 5 V" para os motores das esteiras e a principal "ligada diretamente à fonte de 5 V".
- [ ] **Step 4: §4** — (a) frase confirmando que o código inicial usava 2 048 passos (commit `99786b7`); (b) parágrafo "dois microcontroladores" (resumo da seção da Task 4); (c) parágrafo dos ajustes pós-19/11: guias laterais nas esteiras e modificação da roda separadora com nova calibração do giro. Acrescentar linha "Microcontroladores: Uno + ESP32" ao Quadro 2 só se couber sem refazer o quadro; senão, só o parágrafo.
- [ ] **Step 5: §5.2** — explicar a Tabela de montagem final como pedido→junção; remover ou explicar a coluna "Referência (04/11)" (medida isolada de 04/11, pedido→junção). Nova tabela "Tempos de entrega na validação final (pedido → chegada à roda), em segundos" com as 10 medidas por esteira, média e desvio padrão amostral exatamente como no spec, fonte "Os autores (2026)", bordas laterais abertas (clonar `w:tblPr` da Tabela 1). Frase: diferença entre médias vem do percurso até a saída; na A, três medições perto de 10 s.
- [ ] **Step 6: §5 nova subseção "Validação final"** — 200 ciclos entre 19/11 e 08/12, após as guias; 87% confirmadas pelo sensor, 6,25 cm/s em média; causas dos 13% (peça caindo da A — resolvida com a guia; sensor sem leitura; motor sem acionar → timeout/ERRO); nenhum débito sem confirmação física; a roda não entrou nessa contagem (acerto da roda = R1, 73,3%).
- [ ] **Step 7: §5.3** — hipótese explícita para 6 rpm pior que 7 rpm (ex.: ressonância/zona de baixa velocidade do 28BYJ-48 com a carga da roda; marcar como hipótese não verificada); critério de aprovação da I2: pedido feito no navegador percorre a cadeia, a esteira certa entrega, o estoque é atualizado e os registros aparecem em `estoque_hist`/`eventos_hist` no CX9240, sem falhas, com a roda realinhada a cada ciclo. Registrar a apresentação à banca em 08/12/2026.
- [ ] **Step 8: Custo** — nova tabela "Custo dos materiais do protótipo" com os 15 itens do slide 21 (descrição, qtd., unitário, total) e total R$ 1.427,60; nota: CX9240 do laboratório, fora do custo; esteiras ≈ 60%. Colocar em §3 (materiais). Renumerar tabelas e chamadas no texto.
- [ ] **Step 9: §5.4 limitações** — IRF520 não é de nível lógico (RDS(on) especificado com VGS = 10 V); com 5 V no gate conduz parcialmente, o que pode explicar o PWM mínimo alto e as diferenças entre esteiras.
- [ ] **Step 10: §6** — validação final no texto da conclusão; trabalhos futuros acrescentam persistência do estoque na EEPROM do Uno (observação da banca).
- [ ] **Step 11: Verificar** — `docx2txt.py` e grep: `baixo custo|low-cost` = 0; `87%`, `8,58`, `1 427,60` ou `1.427,60` (usar o formato do artigo: espaço como separador → `1 427,60`), `55 cm`, `5 V`, `EEPROM`, `08/12/2026` presentes; numeração de Tabelas/Quadros sequencial (listar legendas). Zip íntegro. Usuário abre no Word.
- [ ] **Step 12: Commit** — "docs(artigo): validação final, custo, banca e pendências da revisão".

### Task 3: Artigo — referências pendentes

- [ ] **Step 1:** Pesquisar (web) volume de SAHARA; AAMER (2021, IJPCC, DOI 10.1108/IJPCC-08-2020-0113) e canal + data de publicação dos 4 vídeos (youtu.be/v3AOj9dW_zQ, IsJFHfaStQw, BBhDbL3Bgqo, cR9LL5m40CA). Sem dados pessoais nas buscas.
- [ ] **Step 2:** Atualizar as referências no .docx (ABNT: `[S. l.]: Nome do Canal, dd mês aaaa`). O que não for encontrado fica como está e vai para o resumo final.
- [ ] **Step 3: Verificar** texto extraído; **Commit** "docs(artigo): referências completas".

### Task 4: ARCHITECTURE — dois microcontroladores e 5 V

**Files:** Modify `docs/ARCHITECTURE.md` (nova seção após a visão geral da linha 30), `docs/DEPLOYMENT.md`, `docs/INTEGRATION_GUIDE.md`, outros achados pelo grep.

- [ ] **Step 1:** Seção "Por que dois microcontroladores" com os argumentos do spec (A2), os custos da escolha e o link para o card [#38](https://github.com/MatheusNespolo/DataFlowInventory/issues/38) na nota sobre persistência do estoque (hoje `ESTOQUE_INICIAL` 15, não persiste — `arduino/data_flow_inventory/config.h:81`).
- [ ] **Step 2:** `grep -rnE "12 ?V" docs README.md` e corrigir só o que se refere aos motores das esteiras/IRF520/fonte principal para 5 V (fonte chaveada 5 V 6 A). Motor de passo continua 12 V.
- [ ] **Step 3: Verificar** — grep não mostra 12 V associado a esteira/IRF520; links relativos existentes. **Commit** "docs(arquitetura): por que dois microcontroladores; motores das esteiras em 5 V".

### Task 5: Resultados e roteiro da Semana 14

**Files:** Modify `docs/testes/resultados.md`, `docs/testes/roteiros/semana_14_16-20_novembro.md`

- [ ] **Step 1:** `resultados.md`: "Estado atual" em 08/12/2026; I2 ✅ Aprovado (19/11, sem falhas, roda realinhada a cada ciclo); nova linha **V1 — Validação final** (19/11–08/12, 200 ciclos, 87%, tempos pedido→roda com média ± desvio); ajustes pós-18/11 (guias, roda modificada, 5 V); banca 08/12/2026 e observações (EEPROM #38; dois microcontroladores → ARCHITECTURE).
- [ ] **Step 2:** Roteiro da Semana 14: bloco de status fechado; item da integração (card #66) aprovado em 19/11.
- [ ] **Step 3: Verificar** números iguais ao spec; **Commit** "docs(testes): integração total, validação final e banca".

### Task 6: CHANGELOG e README

**Files:** Modify `docs/CHANGELOG.md`, `README.md`

- [ ] **Step 1:** CHANGELOG: `[Não publicado]` vira `[Marco 9] — Conclusão do projeto (banca 08/12/2026)`, com entradas desta branch (artigo, arquitetura, resultados, README, site) além das da Semana 14 já existentes; novo `[Não publicado]` vazio no topo.
- [ ] **Step 2:** README: seção "Resultados e conclusão" (validação final, tempos, integração CX9240, banca, link do artigo); "Próximos Passos" = sensor home na roda, EEPROM (#38), RFID, ensaios de longa duração, pedidos com várias peças; 103 testes onde houver contagem.
- [ ] **Step 3: Verificar** links relativos (`ls` de cada alvo); **Commit** "docs: marco 9 e conclusão no README".

### Task 7: Site de apresentação

**Repo:** `C:\Users\matheusn\Documents\GitHub\dataflow-inventory-site`, branch `docs/conclusao-projeto` a partir de `main` (2dcc602).
**Files:** Modify `src/lib/content.ts`; Create `src/components/Results.tsx` (ou reutilizar `Numbers.tsx` se encaixar); Modify `src/app/page.tsx`.

- [ ] **Step 1:** Ler `AGENTS.md` e o guia relevante em `node_modules/next/dist/docs/` antes de codar.
- [ ] **Step 2:** `content.ts`: `export const resultados` com { ciclos: 200, confirmadas: "87%", tempos: A 8,58 ± 1,32 s, B 7,69 ± 0,39 s, C 5,43 ± 0,30 s (pedido → roda), integracao: "CX9240 aprovada em 19/11/2026", banca: "08/12/2026" }; `arquitetura` ganha nó "Beckhoff CX9240 — historiador SQLite"; "88 testes" → "103 testes".
- [ ] **Step 3:** Seção de resultados no estilo das existentes (mesmas classes e animações de `Numbers.tsx`/`Highlights.tsx`), inserida antes de `Closing`.
- [ ] **Step 4: Verificar** `npm run lint` e `npm run build` sem erros; conferir no preview (`npm run dev`) a seção nova em desktop e mobile.
- [ ] **Step 5: Commit** "feat: resultados finais, CX9240 e 103 testes".

### Task 8: Revisão cruzada e PRs

- [ ] **Step 1:** Varredura: `grep -rnE "88 testes|baixo custo|ESTOQUE_INICIAL|Pendente" README.md docs src` nos dois repos; comparar números (200, 87%, 8,58/7,69/5,43, 73,3%, R$ 1.427,60, 103) entre artigo (texto extraído), README, `resultados.md` e site.
- [ ] **Step 2:** Com o ok do usuário: push dos dois branches e PRs via `gh pr create` (corpo termina com "🤖 Generated with [Claude Code](https://claude.com/claude-code)").

### Task 9: Board (Project #3), em conversa

- [ ] **Step 1:** Para cada card não-Done (#66, #65, #8, #9, #24, #25, #23, #36, #38), perguntar ao usuário o andamento real, um por vez ou em pequenos grupos. Proposta inicial: #66, #65, #8, #9 → Done; #23 coberto pela tabela de custo do artigo (perguntar se fecha).
- [ ] **Step 2:** Aplicar cada mudança aprovada com `gh project item-edit` (ids via `gh project field-list 3 --owner MatheusNespolo` e `gh project item-list`); comentar nos issues o link do PR quando fizer sentido. Nenhum card novo sem pedido explícito.
- [ ] **Step 3: Verificar** `gh project item-list 3 --owner MatheusNespolo` mostra os status combinados.

### Task 10: Encerramento da sessão

- [ ] **Step 1:** Resumo final para o usuário: o que mudou em cada lugar, links dos PRs, pendências que dependem da equipe (referências não encontradas, se houver), e que a próxima sessão é sobre outro tópico.
