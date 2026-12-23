# Bora BC

🌐 Site no ar: https://luciusbyfrost.github.io/lugareslegaisBC/

**Sua cidade, novas descobertas.** Primeira versão de uma plataforma independente de descoberta de lugares e lazer para Barão de Cocais, MG.

> O catálogo desta versão é inteiramente demonstrativo. Todos os lugares são fictícios; fotografias e coordenadas são ilustrativas. Não há avaliações inventadas, endereços, horários ou contatos atribuídos a estabelecimentos reais. Não use as posições de demonstração para viajar.

## Iniciar

Requisitos: Node.js 22.12+ ou 24 LTS e npm. Instale as versões travadas no `package-lock.json`:

```sh
npm ci
npm run dev
```

Abra **http://127.0.0.1:5173/lugareslegaisBC/**. No PowerShell com scripts bloqueados, use `npm.cmd` e `npx.cmd` no lugar de `npm` e `npx`.

```sh
npm test                       # testes unitários
npm run typecheck              # TypeScript estrito
npm run build                  # typecheck e bundle em dist/
npx playwright install chromium
npm run test:e2e               # navegador desktop e celular
npm run preview                # produção local em :4173/lugareslegaisBC/
```

Playwright inicia automaticamente um servidor de preview; execute o build antes dos testes E2E. Em Linux, a instalação pode precisar de `npx playwright install --with-deps chromium`. `npx playwright show-report` abre o relatório. Capturas e traces de falhas ficam em `test-results/` (não versionado).

## O que está implementado

- Início com busca, 10 categorias, destaques, cantinhos escondidos, experiências e sugestão aleatória.
- Catálogo com busca insensível a acentos e filtros combinados por categoria, preço e passeio. Os filtros ficam na URL e podem ser compartilhados.
- Rolê a dois, com amigos, econômico e cantinhos escondidos.
- Detalhes com galeria ampliável, descrição, informações disponíveis, WhatsApp e relacionados. Rotas externas só ficam habilitadas para registros reais com coordenadas verificadas.
- Mapa Leaflet carregado sob demanda, tiles OpenStreetMap com atribuição, marcadores distintos por categoria, filtros e seleção integrada ao catálogo. A lista permite acessar os mesmos registros sem depender do mapa.
- “Perto de mim” pede permissão somente após clique. Ordena os resultados por distância. Coordenadas pessoais não são salvas nem transmitidas ao nosso servidor (inexistente). Os avisos deixam explícita a ordenação demonstrativa.
- Favoritos e tema claro/escuro no LocalStorage, com recuperação de dados inválidos e aviso quando a gravação é bloqueada.
- Agenda com estado vazio honesto, sem eventos ou datas inventados.
- Formulário com validação, rascunho no navegador e exportação JSON. **Não envia dados, não publica sugestões e não simula backend.**
- Navegação responsiva, foco visível, atalho para conteúdo, rótulos acessíveis, modais nativos, suporte a movimento reduzido, estados vazios, falhas de imagem e de mapa. Auditoria automatizada Axe das páginas nos dois temas acompanha os testes de navegador; não substitui uma avaliação manual completa de acessibilidade.

## Estrutura e manutenção

```text
src/
  data/places.ts          Tipos, categorias e registros demonstrativos
  lib/catalog.ts         Busca, filtros, distância, sorteio e links seguros
  lib/repository.ts      Contrato assíncrono para futura fonte remota
  lib/storage.ts         Leitura validada e gravação resiliente
  context.tsx            Catálogo, favoritos e tema
  components/            Cartões, busca, ícones, avisos e mapa
  pages/                 Início, catálogo/mapa/favoritos, detalhes, eventos, sugestões
  styles.css             Tokens, componentes e breakpoints
tests/app.spec.ts        Fluxos de interface desktop e celular
docs/supabase.md         Plano de integração futura
public/                  Logotipos SVG
.github/workflows/       Validação e publicação
```

A identidade usa verdes de serra, areia e dourado. Os títulos usam a tipografia do sistema, com Georgia no destaque da abertura. `src/visual.css` contém os tokens e as interações compartilhadas pelas rotas.

O cenário da abertura é renderizado em WebGL nativo, a partir de montanhas, vegetação, nuvens e partículas procedurais. O módulo é carregado sob demanda e só renderiza enquanto a abertura está visível e a aba está ativa. Celulares, dispositivos em economia de dados, navegadores sem suporte gráfico e preferências de movimento reduzido recebem a paisagem ilustrativa local. O botão de pausa está disponível quando a cena interativa está ativa. A paisagem foi criada para esta interface e não retrata um ponto turístico identificado.

### Cadastrar novos lugares

1. Edite `src/data/places.ts`. Um `id` deve ser único, estável e adequado para URL (ex.: `nome-do-lugar`). Não altere IDs existentes: favoritos e links dependem deles.
2. Escolha um `category` da lista `categories`, uma descrição objetiva e `tags` de passeios. Preço é opcional; deixe ausente quando não souber.
3. Use fotos autorizadas; prefira arquivos otimizados locais e URLs com `import.meta.env.BASE_URL`. Textos devem informar quando as fotos forem ilustrativas. Imagens externas atuais usam Unsplash e dependem de internet.
4. Não use o helper `demo()` para registros reais. Forneça um objeto `Place` com `isDemo: false`, `coordinatePrecision: 'verified'`, coordenadas confirmadas e `sourceUrl` público. Só então a função `directionsUrl` libera rotas.
5. Preencha endereço, contato e funcionamento apenas após verificar fontes oficiais. Ausência é exibida como informação não disponível. O estado atual conserva avisos globais de demonstração: revise-os, os textos de galeria e preços antes de migrar para um catálogo real ou misto.
6. Para acrescentar uma categoria, atualize o array, o mapeamento de ícones em `components/ui.tsx` e os testes. Não insira HTML nos dados: textos são renderizados por React ou `textContent` nos popups.
7. Rode testes e build antes de publicar. Não há cadastro administrativo nesta versão.

### Sugestões e privacidade

Chaves locais: `borabc:favorites`, `borabc:theme`, `borabc:suggestion`. Dados pertencem a este navegador/origem e podem ser apagados pelo usuário nas configurações do navegador. Rascunhos não têm garantia de backup. O botão “Limpar rascunho” remove seu conteúdo salvo. Não solicite documentos nem dados pessoais no formulário.

Não há analytics, conta ou chaves secretas. Imagens, tiles e links externos estão sujeitos à conexão e às políticas dos respectivos serviços. O navegador envia aos provedores os dados técnicos normais de uma requisição. O botão de localização usa a API do navegador; o ponto do usuário aparece no mapa apenas durante a sessão. No mapa, a visualização determina as requisições de tiles ao OpenStreetMap.

## GitHub Pages

Configuração pronta para o repositório **LuciusByFrost/lugareslegaisBC**:

- `vite.config.ts`: `base: '/lugareslegaisBC/'`.
- `HashRouter`: URLs como `/lugareslegaisBC/#/lugar/cafe-raiz`. Atualização direta e links compartilhados funcionam sem regras de reescrita no Pages.
- Workflow testa com Vitest, compila, instala Chromium, valida desktop/mobile e publica `dist/` somente se todas as etapas passarem. Pull requests apenas validam.

Para ativar a publicação, após revisar e fazer seu próprio commit/push:

1. No GitHub, abra **Settings → Pages → Build and deployment → Source → GitHub Actions**.
2. Envie para `main` ou `master`, ou execute manualmente “Testar e publicar Bora BC” na aba Actions.
3. Consulte o resultado do job `deploy`. URL esperada após ativação: **https://luciusbyfrost.github.io/lugareslegaisBC/**.

Se o repositório mudar de nome, ajuste `base`, `baseURL` e `webServer.url` no Playwright. A configuração segue a [documentação de deploy do Vite](https://vite.dev/guide/static-deploy.html#github-pages). O mapa segue as APIs do Leaflet 1.9 e mantém a [atribuição OpenStreetMap](https://www.openstreetmap.org/copyright). Observe a [política de uso dos tiles](https://operations.osmfoundation.org/policies/tiles/) ao aumentar o tráfego.

**Nenhum commit, push, alteração remota ou publicação é feito automaticamente durante a implementação local.** O workflow só entra em ação depois que você enviar o código ou o executar no GitHub.

## Limitações desta versão

Não inclui backend, moderação, login, sincronização entre dispositivos, contatos reais, eventos confirmados ou catálogo verificado. Sugestões ficam locais. Fotos e mapa precisam de internet; falhas têm aviso/fallback. Não há mapa offline. Os testes de navegador simulam imagens e tiles para verificar a interface sem depender de serviços externos; não garantem disponibilidade dos provedores. A emulação mobile valida layout e interações no Chromium, sem substituir testes em aparelhos físicos/Safari. Integração futura com Supabase está descrita abaixo; não está conectada nem recebe dados hoje.

