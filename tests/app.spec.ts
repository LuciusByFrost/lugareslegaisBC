import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test.beforeEach(async ({ page }) => {
  // UI tests remain deterministic without relying on remote photo/tile services.
  await page.route('https://images.unsplash.com/**', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700"><rect width="1000" height="700" fill="#62836b"/><path d="M0 700 400 100 1000 700" fill="#254c39"/></svg>' }));
  await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({ contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aD1sAAAAASUVORK5CYII=', 'base64') }));
});
test('início, busca e filtros combinados', async ({ page }) => {
  await page.goto('');
  await expect(page.getByRole('heading', { name: 'Onde vamos hoje?' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Pesquisar lugares', exact: true }).fill('cafe');
  await page.getByRole('button', { name: 'Explorar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Café Raiz', exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: 'Categoria', exact: true }).selectOption('cafeterias');
  await page.getByRole('combobox', { name: 'Faixa de preço', exact: true }).selectOption('$');
  await page.getByRole('combobox', { name: 'Tipo de passeio', exact: true }).selectOption('dois');
  await expect(page.locator('.place-card')).toHaveCount(1);
  await page.getByRole('combobox', { name: 'Faixa de preço', exact: true }).selectOption('gratis');
  await expect(page.getByRole('heading', { name: 'Nenhum lugar com esses filtros.' })).toBeVisible();
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(page.locator('.place-card')).toHaveCount(10);
});
test('favoritos e tema persistem após recarregar', async ({ page }) => {
  await page.goto('#/explorar');
  await page.getByRole('button', { name: 'Salvar Café Raiz nos favoritos', exact: true }).click();
  await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('link', { name: 'Favoritos (1)' }).click();
  await expect(page.locator('.place-card')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Café Raiz', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Remover Café Raiz dos favoritos', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Seu próximo passeio começa aqui.' })).toBeVisible();
});
test('detalhes, galeria, compartilhamento e rotas seguras', async ({ page }) => {
  await page.goto('#/lugar/cafe-raiz');
  await expect(page.getByRole('heading', { name: 'Café Raiz', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Como chegar', exact: true })).toBeDisabled();
  await expect(page.getByRole('link', { name: 'Compartilhar', exact: true })).toHaveAttribute('href', /https:\/\/wa.me\/\?text=/);
  await page.getByRole('button', { name: 'Ampliar fotografia ilustrativa principal' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Próxima fotografia' }).click();
  await expect(page.getByRole('dialog')).toContainText('2 / 2');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Café Raiz', exact: true })).toBeVisible();
});
test('mapa filtra e seleciona lugares sem solicitar localização automaticamente', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition: () => { throw new Error('Localização solicitada sem interação'); } } }); });
  await page.goto('#/mapa');
  await expect(page.getByRole('region', { name: /Mapa de lugares/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'OpenStreetMap', exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: 'Categoria', exact: true }).selectOption('cafeterias');
  await expect(page.locator('.leaflet-marker-icon')).toHaveCount(1);
  await page.locator('.map-list-item button').click();
  await expect(page.locator('.map-list .place-card')).toHaveCount(1);
  await page.locator('.map-list').getByRole('link', { name: 'Ver detalhes' }).click();
  await expect(page.getByRole('heading', { name: 'Café Raiz', exact: true })).toBeVisible();
});
test('perto de mim trata permissão negada', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition: (_success: unknown, failure: (error: { code: number }) => void) => failure({ code: 1 }) } }));
  await page.goto('#/explorar');
  await page.getByRole('button', { name: 'Perto de mim' }).click();
  await expect(page.getByRole('status')).toContainText('Permissão de localização negada');
});
test('perto de mim ordena sem persistir coordenadas', async ({ page }) => {
  await page.context().grantPermissions(['geolocation']);
  await page.context().setGeolocation({ latitude: -19.938, longitude: -43.484 });
  await page.goto('#/explorar');
  await page.getByRole('button', { name: 'Perto de mim' }).click();
  await expect(page.getByRole('status')).toContainText('Ordenado por proximidade');
  await expect(page.locator('.place-card').first()).toContainText('Café Raiz');
  expect(await page.evaluate(() => Object.keys(localStorage).some(k => /position|location|coord/i.test(k)))).toBe(false);
  await page.getByRole('button', { name: 'Remover localização' }).click();
  await expect(page.getByRole('status')).toContainText('Localização removida');
});
test('sugestão salva rascunho e exporta sem envio para backend', async ({ page }) => {
  await page.goto('#/sugerir');
  await expect(page.getByText('Nenhum dado será enviado ou publicado.', { exact: false })).toBeVisible();
  await page.getByLabel('Nome do lugar').fill('Meu lugar sugerido');
  await page.getByLabel('Categoria', { exact: false }).selectOption('cafeterias');
  await page.getByLabel('O que torna esse lugar especial?').fill('Uma sugestão de local que ainda precisa ser verificada.');
  await page.getByRole('button', { name: 'Salvar rascunho local' }).click();
  await expect(page.getByRole('status')).toContainText('Nada foi enviado');
  await page.reload();
  await expect(page.getByLabel('Nome do lugar')).toHaveValue('Meu lugar sugerido');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar JSON' }).click();
  expect((await download).suggestedFilename()).toBe('bora-bc-sugestao.json');
  await page.getByRole('button', { name: 'Limpar rascunho' }).click();
  await expect(page.getByLabel('Nome do lugar')).toHaveValue('');
});
test('sorteio, agenda honesta e páginas inexistentes', async ({ page }) => {
  await page.goto('');
  await page.locator('.random-section').getByRole('button', { name: 'Bora pra onde?' }).click();
  await expect(page).toHaveURL(/#\/lugar\//);
  await page.goto('#/eventos');
  await expect(page.getByRole('heading', { name: /O próximo encontro/ })).toBeVisible();
  await page.goto('#/lugar/nao-existe');
  await expect(page.getByRole('heading', { name: 'Esse lugar não foi encontrado.' })).toBeVisible();
  await page.goto('#/nao-existe');
  await expect(page.getByRole('heading', { name: 'Esse caminho ainda não existe.' })).toBeVisible();
});
test('navegação, categorias e ausência de overflow horizontal', async ({ page }, testInfo) => {
  await page.goto('');
  await page.locator('.category-grid').getByRole('link', { name: 'Cachoeiras' }).click();
  await expect(page.getByRole('combobox', { name: 'Categoria', exact: true })).toHaveValue('cachoeiras');
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Abrir menu' }).click();
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Eventos', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'O que vem por aí.' })).toBeVisible();
  for (const route of ['', '#/explorar', '#/mapa', '#/favoritos', '#/lugar/cafe-raiz', '#/sugerir', '#/eventos']) {
    await page.goto(route);
    await expect(page.locator('h1, .empty-state h2').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});
test('paisagem local mantém a busca disponível sem WebGL', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { value: 8 });
    Object.defineProperty(navigator, 'deviceMemory', { value: 8 });
    Object.defineProperty(navigator, 'connection', { value: { saveData: false } });
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, options?: unknown) {
        if (/^(webgl|experimental-webgl)/.test(type)) {
          this.dataset.contextAttempt = 'true';
          return null;
        }
        return Reflect.apply(getContext, this, [type, options]);
      },
    });
  });
  await page.goto('');
  const image = page.locator('.hero-poster');
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  if (testInfo.project.name === 'desktop') await expect(page.locator('.hero-canvas')).toHaveAttribute('data-context-attempt', 'true');
  await expect(page.getByRole('button', { name: 'Pausar animação da paisagem' })).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Pesquisar lugares', exact: true }).fill('cachoeira');
  await page.getByRole('button', { name: 'Explorar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Cachoeira do Encontro', exact: true })).toBeVisible();
});
test('movimento reduzido mantém a navegação e o acesso por teclado', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  const hero = page.locator('.hero-content');
  await expect(hero).toHaveCSS('animation-name', 'none');
  await page.clock.install();
  await page.clock.runFor(500);
  await expect(page.locator('.hero-canvas')).not.toHaveAttribute('data-ready', 'true');
  await page.getByRole('button', { name: 'Ver categorias' }).click();
  await expect(page.getByRole('region', { name: 'Explore por categoria' })).toBeFocused();
  if (testInfo.project.name === 'mobile') {
    const toggle = page.getByRole('button', { name: 'Abrir menu' });
    await toggle.click();
    await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }
});
test('dados locais corrompidos e imagens indisponíveis não quebram interface', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('borabc:favorites', '{bad'); localStorage.setItem('borabc:theme', '"invalid"'); });
  await page.route('https://images.unsplash.com/**', route => route.abort());
  await page.goto('#/explorar');
  await expect(page.locator('.place-card')).toHaveCount(10);
  await expect(page.locator('.photo-fallback').first()).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
test('acessibilidade WCAG nas páginas e nos dois temas', async ({ page }) => {
  test.setTimeout(120000);
  for (const theme of ['light', 'dark']) {
    await page.goto('');
    if (theme === 'dark') await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
    for (const route of ['', '#/explorar', '#/lugar/cafe-raiz', '#/mapa', '#/sugerir', '#/eventos']) {
      await page.goto(route);
      await expect(page.locator('h1')).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(results.violations, `${theme} ${route}: ${JSON.stringify(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })))}`).toEqual([]);
    }
  }
});
