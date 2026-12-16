# Orientações para agentes

## Projeto

Block Press é um jogo de blocos para navegador, em português e inglês, publicado como site estático no GitHub Pages. Use HTML, CSS e JavaScript sem framework ou backend; não adicione dependências ou uma etapa de build sem necessidade.

- `game.js`: regras e estado do jogo; mantenha a lógica independente do DOM.
- `app.js`: interface, desenho em canvas, controles, traduções e áudio.
- `styles.css` e `index.html`: apresentação e estrutura.
- `sw.js`, `pwa.js` e `manifest.webmanifest`: instalação e funcionamento offline.
- `tests/`: testes com o runner nativo do Node.js.

Consulte `PRODUCT.md` para o contexto do produto e `DESIGN.md` para a identidade visual.

## Clean Code

- **DRY:** reutilize lógica duplicada e extraia funções compartilhadas quando houver uma duplicação real; não copie e cole comportamento.
- **KISS:** escolha a solução mais simples que resolva o problema, sem abstrações prematuras.
- **YAGNI:** implemente apenas o necessário para a solicitação atual.
- **SOLID:** dê a cada unidade uma responsabilidade (SRP); favoreça extensões sem quebrar o comportamento existente (OCP); preserve contratos ao substituir implementações (LSP); mantenha interfaces pequenas (ISP); e evite depender de detalhes de implementação desnecessários (DIP). Aplique esses princípios proporcionalmente, sem criar classes ou camadas apenas para segui-los.
- Faça mudanças pequenas e focadas; siga os padrões existentes e atualize a documentação diretamente afetada.
- Trate falhas explicitamente, seguindo os padrões existentes de aviso ou registro; não oculte erros nem indique sucesso quando uma operação falhar.

## Interface e acessibilidade

- Preserve a identidade de prensa tipográfica descrita em `DESIGN.md` e mantenha o tabuleiro como foco visual.
- Mantenha a experiência responsiva: controles táteis em telas estreitas, teclado disponível em qualquer largura e prévia das próximas três peças sem cortes ou distorções.
- Atualize os textos e nomes acessíveis em português e inglês juntos, incluindo os valores iniciais em HTML quando aplicável.
- Preserve nomes acessíveis dos controles e canvases, foco visível e suporte a `prefers-reduced-motion`.
- Em alterações de canvas, diferencie coordenadas lógicas de pixels físicos e verifique diferentes densidades de tela.

## Jogo, dados e offline

- Preserve as regras descritas no README, incluindo saco de sete peças, rotação SRS, reserva, pontuação e pausa; altere o comportamento apenas quando solicitado.
- Preserve o recorde e o idioma armazenados localmente e os avisos quando o armazenamento ou áudio estiver indisponível.
- Mantenha a aplicação funcional sob um subcaminho do GitHub Pages e offline após a instalação do service worker. Ao adicionar ou remover recursos necessários ao app, atualize a lista de arquivos do cache em `sw.js` e os testes relacionados.

## Verificação

- Execute `node --test tests/*.test.cjs` para validar as alterações. Acrescente testes focados para novos comportamentos e regressões.
- Para testar localmente, execute `python3 -m http.server 8000` e abra `http://localhost:8000`.
- Para mudanças visuais, verifique desktop e mobile, inclusive proporção e limites dos elementos; informe quando não puder testar em dispositivos reais.

## Publicação e releases

- O deploy do GitHub Pages ocorre por `.github/workflows/deploy.yml` em pushes para `main`.
- O workflow de release usa `scripts/release.cjs`: a primeira versão é `v0.1.0`; depois, `release:major` ou `release:minor` escolhe o incremento e, sem essas labels, usa-se patch. Se ambas existirem, prevalece major.
- Preserve a criação de uma release por PR mesclado e a reutilização da tag em reexecuções. Ao alterar a automação, mantenha testes para concorrência e recuperação de falhas.
