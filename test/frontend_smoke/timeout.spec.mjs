// Timeout de entrega: a peça não chega à junção no prazo (marco M2 do firmware, ERR_TIMEOUT)
// e o sistema vai para ERRO com o tipo timeout, sem debitar o estoque. Backend: simulador
// (porta 3100, SIMULAR_FALHAS=true); o evento de teste simular_timeout_na_entrega faz a
// próxima entrega não ser confirmada (issue #36).
import { test, expect } from '@playwright/test';
import { coletarErros, esperarSemErros, historicoContendo, INTERVALO_COMANDO_MS } from './helpers.mjs';

test('timeout — entrega sem confirmação: ERRO timeout sem débito e Reiniciar volta ao estado inicial', async ({ page }) => {
  const erros = coletarErros(page);
  await page.goto('/');
  const estado = page.locator('#estado-atual');
  await expect(estado).toHaveText('AGUARDANDO_PEDIDO');

  const estoqueC = (await page.locator('#estoque-c').textContent()).trim();
  const antes = await historicoContendo(page, 'Erro: timeout — Peça C').count();

  // Armado no simulador, como a queda na entrega de energia.spec.mjs: não depende do tempo
  // de resposta do navegador.
  await page.evaluate(() => window.dfiSocket.emit('simular_timeout_na_entrega'));
  await page.locator('#btn-solicitar-c').click();

  await expect(estado).toHaveText('ERRO');
  await expect(historicoContendo(page, 'Erro: timeout — Peça C')).toHaveCount(antes + 1);
  await expect(page.locator('#estoque-c')).toHaveText(estoqueC);       // sem débito
  await expect(page.locator('#btn-solicitar-a')).toBeDisabled();
  await expect(page.locator('#alerta-energia')).toBeHidden();         // não é falta de energia

  // Reiniciar: volta a aguardar e a próxima entrega é normal.
  await page.waitForTimeout(INTERVALO_COMANDO_MS + 100);
  await page.locator('#btn-reset').click();
  await expect(estado).toHaveText('AGUARDANDO_PEDIDO');
  await expect(page.locator('#btn-solicitar-c')).toBeEnabled();

  const entregasC = await historicoContendo(page, 'Peça C entregue').count();
  await page.waitForTimeout(INTERVALO_COMANDO_MS + 100);
  await page.locator('#btn-solicitar-c').click();
  await expect(historicoContendo(page, 'Peça C entregue')).toHaveCount(entregasC + 1);
  await expect(estado).toHaveText('AGUARDANDO_PEDIDO');

  esperarSemErros(erros);
});
