# Validação da primeira versão

Ambiente local: Windows, Node.js 24, Chromium do Playwright. Build com TypeScript estrito e Vite. Nenhum commit, push ou deploy remoto foi realizado.

| Verificação | Resultado |
| --- | --- |
| `npm test` | 10 testes unitários aprovados |
| `npm run build` | TypeScript e bundle de produção aprovados |
| `npm run test:e2e` | 22 testes aprovados, distribuídos entre desktop e celular |
| Axe / WCAG A e AA | Sem violações detectadas nas seis páginas auditadas em claro e escuro, nas duas resoluções |
| Revisão visual com Playwright | Capturas de início, catálogo e tema escuro; fotos externas carregaram e não houve erro de JavaScript no início |
| Overflow horizontal | Não detectado nas rotas principais de desktop e celular |
| `git diff --check` | Sem erros |

Os testes E2E cobrem pesquisa, filtros combinados, URL de categorias, favoritos, persistência, tema, galeria, WhatsApp, proteção contra rotas fictícias, mapa, atribuição, seleção, localização permitida/negada, rascunhos, exportação JSON, sorteio, agenda vazia, páginas inexistentes, armazenamento corrompido e falhas de imagens. A auditoria Axe cobre início, catálogo, detalhes, mapa, sugestões e eventos.

Imagens e tiles são simulados nos testes E2E para evitar dependência de serviços externos. A revisão visual separada usa fotos externas. Para reproduzir essa revisão, execute `npm run preview -- --port 4174 --strictPort` e, em outro terminal, `node tools/visual-review.mjs`. Capturas são geradas em `test-results/visual/` e não entram no Git.

Limites: auditoria automática não certifica conformidade integral de acessibilidade. Emulação Chromium mobile não é teste em aparelho físico nem em Safari. Disponibilidade contínua de fotos e tiles, publicação remota e permissões do GitHub Pages não foram validadas. Ative o Pages pelo GitHub após revisar e enviar seu próprio commit. Backend, Supabase e catálogo real ainda não estão conectados.
