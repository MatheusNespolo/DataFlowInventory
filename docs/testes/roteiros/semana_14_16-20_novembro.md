# Roteiro de Testes — Semana 14 (16–20/11/2026)

> **Estado da bancada (17/11/2026):** as esteiras A, B e C e a roda separadora estão montadas na base. Em 16/11 a equipe **testou na bancada a detecção da falta de energia dos periféricos** (card [#80](https://github.com/MatheusNespolo/DataFlowInventory/issues/80)) e começou a **calibrar o giro da roda separadora**: com **7 RPM**, na primeira volta todos os produtos caem no compartimento certo, mas a marca da roda vai se afastando da marca da base a cada volta; com **6 RPM**, a roda fica muito fora das posições. Em 17/11: acabamentos e fechamento da calibração. Esta semana recebe o que ficou aberto na [Semana 13](semana_13_09-13_novembro.md). Estado completo e histórico em [`resultados.md`](../resultados.md).

> **Atualização de estado (18/11/2026):** em 17/11 a equipe **interrompeu a calibração e os testes com a roda separadora**. Com 7 RPM e 4076 passos por volta, o resultado foi **razoável**, mas a roda **deve ser ajustada ao neutro a cada volta**. O acabamento da elétrica, da base e dos cabos e o ajuste da passagem de A e C foram concluídos, e as esteiras foram retestadas (15 ciclos cada). Em **18/11 não há bancada de testes**: o dia fica para melhorias de acabamento. A **integração geral** fica para **19/11**, com foco total.

> **Fechamento (09/12/2026):** a integração total com o CX9240 foi feita em **19/11** e **aprovada sem falhas**, com a roda realinhada ao neutro a cada ciclo. A calibração da roda não foi retomada nesta semana; depois de 19/11, durante a validação final (200 ciclos, 87%), a roda foi modificada e as esteiras ganharam guias laterais. Resultados em [`resultados.md`](../resultados.md). Semana encerrada.

| Item | Status (09/12/2026) | Origem |
|---|---|---|
| Detecção da falta de energia dos periféricos (B4) | ✅ Testada (16/11) | card #80; quedas durante uma entrega sem registro separado |
| Calibração do giro da roda separadora | ⚠️ Interrompida (17/11): resultado razoável, com ajuste ao neutro a cada volta | Bloco 1 abaixo |
| Ajuste mecânico da passagem de A e C para a esteira principal | ✅ Concluído (17/11) | transferido da Semana 13 |
| Tempo do produto entre a junção e o fim da esteira principal | ✅ Marcado como feito (17/11); valor não registrado | transferido da Semana 13 |
| Acabamento da elétrica, da base e dos cabos | ✅ Concluído (17/11); melhorias de acabamento em 18/11 | transferido da Semana 13 |
| Reteste das esteiras depois do acabamento | ⚠️ Feito (17/11): 15 ciclos por esteira; o produto nem sempre cai no compartimento certo | Bloco 2 abaixo |
| Integração total do projeto, com o CX9240 | ✅ Aprovada sem falhas (19/11) | transferido da Semana 13 (card [#66](https://github.com/MatheusNespolo/DataFlowInventory/issues/66)) |

## Objetivos

1. Fechar a calibração da roda separadora: a marca volta ao lugar em voltas seguidas e o produto cai no compartimento certo em pedidos seguidos.
2. Concluir o acabamento da elétrica, da base e dos cabos, sem alterar o comportamento já aprovado.
3. Fazer a integração total do projeto, com o CX9240, e registrar a evidência final.

## Cronograma

| Data | Atividade | Saída esperada | Status |
|---|---|---|---|
| **16/11 (seg.)** | Teste da falta de energia (B4); calibração da roda com 7 e 6 RPM. | Detecção conferida na bancada; RPM escolhido. | ✅ B4 testado · ⚠️ 7 RPM acerta a 1ª volta, mas a marca se afasta nas seguintes; 6 RPM fica muito fora |
| **17/11 (ter.)** | Acabamentos e fechamento da calibração. | Acabamento concluído; volta fechando na marca 5 vezes seguidas. | ✅ Acabamento, ajuste de A e C e reteste (15 ciclos por esteira) · ⚠️ Calibração interrompida: resultado razoável, com ajuste ao neutro a cada volta |
| **18/11 (qua.)** | Melhorias de acabamento. | — | Sem bancada de testes |
| **19/11 (qui.)** | Integração geral do projeto, com o CX9240. | Evidência final em `resultados.md`. | ✅ Integração total aprovada sem falhas |
| **20/11 (sex.)** | Reserva para o que ficar aberto na integração. | — | Não foi necessária |

> ⚠️ A ordem pode mudar conforme a disponibilidade da bancada. O que não for executado fica como **pendente**, sem presumir aprovação.

---

## Bloco 1 — fechamento da calibração da roda separadora

**Configuração em teste** (`config.h`, commit `2a1f775`, 17/11): `SEPARADOR_PASSOS_POR_VOLTA` **4096** (antes 4076) e `SEPARADOR_RPM` **7** (antes 10). `SEPARADOR_PASSOS_BIBLIOTECA` continua 4096.

**Configuração final, para a integração** (`8ad2700` e `459184a`): `SEPARADOR_PASSOS_POR_VOLTA` **4076**, `SEPARADOR_PASSOS_BIBLIOTECA` **4076** e `SEPARADOR_RPM` **7**.

> **Encerramento (17/11):** a calibração foi **interrompida** com um resultado **razoável**: com 7 RPM, tanto 4096 quanto 4076 passos ficaram mais próximos do esperado, mas ainda perdem alguns passos por volta. Por isso a roda **deve ser ajustada ao neutro a cada volta**. Na integração (Bloco 3), conferir a marca da roda no neutro e realinhá-la antes de cada volta. Os critérios de saída abaixo ficam em aberto, como pendência de melhoria contínua. O Uno não tem sensor de referência: um sensor no neutro (por exemplo, um TCRT5000 ou um fim de curso) permitiria ao firmware se realinhar sozinho, se a equipe quiser tratar isso depois.

**Observado em 16/11:**

| RPM | Resultado |
|---:|---|
| 7 | Na primeira volta, todos os produtos caem nos compartimentos certos; nas voltas seguintes, a marca da roda vai se afastando da marca da base |
| 6 | A roda fica muito fora das posições |

**Leitura:** um erro que **cresce a cada volta, sempre no mesmo sentido**, é a assinatura de um **número de passos por volta errado**: ele soma o mesmo desvio em toda volta. A perda de passos costuma ser irregular e depende da carga. Em 04/11, a volta medida fechou com **4076** passos; com **4096** sobram 20 passos por volta (cerca de 1,8°), e o próprio comentário do `config.h` avisa que esse arredondamento desalinha os compartimentos em poucas voltas. Hipótese a confirmar: o 7 RPM resolveu a perda de passos, e o 4096 passou a acumular desvio. O teste abaixo separa as duas coisas, **uma constante por vez**.

**Antes de começar:** ligue o Uno com a roda no neutro (não há sensor de referência), e repita o alinhamento depois de qualquer reinício.

1. **Sentido do desvio**, com 7 RPM e 4096: faça 5 voltas sem pedidos pelo Serial Monitor (`CMD:SEP:A` → `CMD:SEP:B` → `CMD:SEP:0`) e anote, a cada volta, se a marca da roda para **adiantada** (passou da marca da base) ou **atrasada**, e quanto (em graus ou em mm na borda).
2. **Se adiantar** de forma regular: passos por volta demais. Volte para `SEPARADOR_PASSOS_POR_VOLTA` 4076, mantendo 7 RPM, e repita as 5 voltas.
3. **Se atrasar** de forma regular: passos por volta de menos. Ajuste pela fórmula abaixo.
4. **Se o desvio for irregular** (varia de uma volta para outra, ou aparece mais em um trecho): perda de passos. Conferir atrito da roda com a abertura da base e a fixação no eixo, antes de mudar o RPM.
5. Com a volta fechando, conferir os **compartimentos centrados** e os **pedidos seguidos**, como no Bloco 1b da [Semana 13](semana_13_09-13_novembro.md).

**Fórmula do ajuste fino:** com o desvio médio por volta `d` (em graus, positivo se adiantar), `passos novos = passos atuais × 360 ÷ (360 + d)`. Exemplo: com 4096 e a marca adiantando 1,8° por volta, 4096 × 360 ÷ 361,8 ≈ 4076. Manter `SEPARADOR_PASSOS_BIBLIOTECA` ≥ o valor novo e múltiplo de 4.

| Teste | RPM | Passos por volta | Desvio por volta (sentido e tamanho) | Resultado | Commit |
|---|---:|---:|---|---|---|
| 5 voltas (16/11) | 7 | 4096 | cresce a cada volta (sentido e tamanho não registrados) | ⚠️ 1ª volta certa | `2a1f775` |
| 5 voltas (16/11) | 6 | 4096 | muito fora das posições | ❌ | — |
| 5 voltas | 7 | 4096 | Mais próximo do esperado, ainda perde alguns passos por volta |  |  |
| 5 voltas | 7 | 4076 | Mais próximo do esperado, ainda perde alguns passos por volta |  |  |
| Compartimentos A, B e C centrados | 7 | 4096 | Mais próximo do esperado, ainda perde alguns passos por volta |  |  |
| Pedidos seguidos | 7 |  |  |  |  |

Ao fechar, atualizar o comentário de `SEPARADOR_PASSOS_POR_VOLTA` e `SEPARADOR_RPM` no `config.h` com o valor final e o motivo.

**Critério de saída:** [ ] a volta completa fecha na marca 5 vezes seguidas · [ ] cada compartimento centrado sob o ponto de queda · [ ] produto no compartimento certo em pedidos seguidos · [ ] valores finais e commit registrados.

---

## Bloco 2 — acabamento e reteste

Itens dos Blocos 2 e 3 da [Semana 13](semana_13_09-13_novembro.md):

- [x] Fiação organizada, sem contato com partes móveis; motor de passo em fonte de 12 V dedicada, com **GND comum** ao Uno; cabos do I²C e da serial afastados dos cabos dos motores.
- [x] Acabamento da base e dos cabos, sem interferir nas esteiras, nos sensores nem na roda.
- [x] Ajuste mecânico da passagem de A e C para a esteira principal, com ≥ 5 entregas de cada.
- [x] Tempo do produto entre a junção e o fim da esteira principal (para `SEPARADOR_ESPERA_APOS_ENTREGA_MS`).

Depois do acabamento, ≥ 5 entregas por esteira:

| Esteira | Referência (04/11) | Depois do acabamento | Ciclos | Falhas | Observações |
|---|---:|---:|---:|---|---|
| A | 5513 ms | 5513 ms | 15 | 5 | As peças nem sempre caem no compartimento certo da roda separadora, melhoria contínua em andamento |
| B | 4437 ms | 4437 ms | 15 | 3 | As peças nem sempre caem no compartimento certo da roda separadora, melhoria contínua em andamento |
| C | 4086 ms | 4086 ms | 15 | 4 | As peças nem sempre caem no compartimento certo da roda separadora, melhoria contínua em andamento |

**Critério de saída:** [ ] nenhuma esteira mudou de comportamento · [ ] a volta da roda continua fechando na marca · [ ] sistema energiza sem reinício (`inicio` só no boot).

---

## Bloco 3 — integração total do projeto

Prevista para **19/11**. Seguir o Bloco 4 da [Semana 13](semana_13_09-13_novembro.md) (critérios do card [#66](https://github.com/MatheusNespolo/DataFlowInventory/issues/66)), já com o CX9240. Como a calibração da roda ficou em aberto (Bloco 1), **realinhar a roda ao neutro a cada volta** e registrar quantos produtos caíram no compartimento errado. A falta de energia (B4) foi testada em 16/11; na integração, basta repetir uma queda **durante uma entrega** e conferir que o estoque não é debitado.

**Critério de saída:** [ ] integração total concluída com logs e sequência de eventos registrados · [ ] sistema estável em operação em série · [ ] falhas classificadas como pendência ou ajuste de bancada.

---

## Fechamento e evidências

Registrar ao fim de cada dia, conforme o [mapa da documentação](../../README.md):

- resultados em [`resultados.md`](../resultados.md) (estado atual, registro e diário);
- uma entrada curta no [`CHANGELOG.md`](../../CHANGELOG.md), em `[Não publicado]`;
- fotos depois do acabamento e da integração total, em [`img/prototipo/`](../../../img/prototipo/);
- comentário nos cards [#65](https://github.com/MatheusNespolo/DataFlowInventory/issues/65) (roda separadora e produtos), [#66](https://github.com/MatheusNespolo/DataFlowInventory/issues/66) (integração total), [#80](https://github.com/MatheusNespolo/DataFlowInventory/issues/80) (falta de energia) e [#9](https://github.com/MatheusNespolo/DataFlowInventory/issues/9) (testes do sistema).

Marcar cada item como **aprovado**, **falhou**, **bloqueado** ou **não executado**.
