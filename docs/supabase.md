# Preparação para Supabase

O ponto de integração é `PlaceRepository.list(signal)` em `src/lib/repository.ts`. Atualmente retorna dados locais, mas a UI já possui estados de carregamento, cancelamento, erro e nova tentativa. Um adaptador remoto pode ser selecionado nesse módulo, mantendo as páginas.

Antes de conectar:

1. Criar projeto Supabase e uma tabela `places` com as propriedades do tipo `Place`: `id`, `name`, `category`, `summary`, `description`, `area`, campos opcionais de endereço/contatos, `price`, `tags`, `coordinates`, `images`, `featured`, `is_demo`, `coordinate_precision`, `source_url`. Acrescentar `status`, `verified_at`, `created_at` e `updated_at`.
2. Usar migrations versionadas, constraints para categorias e coordenadas válidas, HTTPS para links/imagens e comprimentos máximos. Fazer conversão explícita `snake_case` → `Place` e validar o payload no adaptador. Nunca assumir que JSON remoto é confiável com um simples cast TypeScript.
3. Habilitar RLS. Consulta anônima somente de registros `status = 'published'`. Escrita no catálogo somente para administradores autenticados, autorizados por função/claim confiável no servidor. Não permitir escrita pública na tabela.
4. Criar tabela separada de sugestões com estado pendente e sem leitura anônima. Receber sugestões por Edge Function com validação, limite de requisições, proteção antiabuso e regras de retenção. Não liberar `insert` público indiscriminado. Publicação exige revisão humana, confirmação da fonte e autorização de imagem.
5. Guardar segredos do servidor no Supabase. Uma futura URL e chave *publishable* podem ser variáveis `VITE_…`, sempre protegidas por RLS. **Nunca colocar service role, senhas ou tokens privados em variáveis VITE, Git, LocalStorage ou bundle.**
6. Implementar envio real apenas depois de existir endpoint funcional. Atualizar formulário, mensagens, consentimento e documentação. Distinguir pendente, enviado, erro e publicado; não confundir rascunho local com recebimento pela equipe.
7. Para favoritos sincronizados, criar tabela por usuário com RLS baseada em `auth.uid()` e mecanismo explícito para importar favoritos locais após login. Manter a navegação pública sem conta.
8. Substituir os registros fictícios por fontes verificadas, revisar avisos globais e liberar rotas apenas para coordenadas confirmadas. Testar falhas, payload inválido, autorização, duplicidades e paginação.

Nenhuma migration foi aplicada, nenhum projeto foi provisionado e nenhuma chave é necessária para executar esta versão.
