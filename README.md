# Block Press

Um jogo de blocos em queda para navegador, em português e inglês, com visual inspirado em uma prensa tipográfica. Feito com HTML, CSS e JavaScript, sem framework ou servidor.

![Block Press durante uma partida, com tabuleiro, pontuação e próximas peças](assets/screenshot.png)

## Instalar no celular

Abra o site publicado em HTTPS. No Android, use a opção **Instalar app** ou **Adicionar à tela inicial** no menu do navegador. No iPhone, abra no Safari e escolha **Compartilhar → Adicionar à Tela de Início**. Os nomes das opções podem variar conforme o navegador e a versão do sistema.

Depois da primeira visita online e da instalação do suporte offline, o jogo pode ser aberto sem conexão. Recorde e idioma continuam armazenados no dispositivo. A instalação e o uso offline dependem do suporte do navegador; `localhost` também permite testar o service worker.

## Jogar localmente

Na raiz do projeto, inicie um servidor estático, por exemplo:

```sh
python3 -m http.server 8000
```

Abra [http://localhost:8000](http://localhost:8000). Não é necessário instalar dependências.

## Controles

| Ação | Teclado |
| --- | --- |
| Mover | Setas esquerda e direita |
| Descer uma linha | Toque na seta para baixo |
| Girar | Seta para cima (horário) |
| Guardar peça | H |
| Soltar | Segure a seta para baixo por 0,3 segundo |
| Pausar ou retomar | P |

Em telas estreitas, use também os botões táteis. O seletor no cabeçalho troca o idioma; o botão de som ativa ou silencia os efeitos, incluindo um som futurista ao eliminar linhas. Os efeitos são sintetizados com a Web Audio API após uma interação, sem arquivos de áudio ou pacote adicional. Se o navegador não oferecer áudio, o jogo continua funcionando em silêncio.

## Regras e recursos

O jogo usa saco de sete peças, rotação SRS com wall kicks, reserva, prévia das próximas três peças, projeção de queda, pontuação, níveis, T-spins, combos e bônus consecutivos. O recorde e o idioma ficam no `localStorage` do navegador. Ao trocar de aba, a partida é pausada.

## Testes

Com Node.js instalado:

```sh
node --test tests/*.test.cjs
```

## Publicar no GitHub Pages

Em **Settings → Pages**, selecione **GitHub Actions** como fonte. O workflow **Deploy static site to GitHub Pages** publica os arquivos da raiz a cada push em `main` e também pode ser executado manualmente na aba **Actions**.

## Releases

Cada pull request mesclado em `main` gera uma tag e uma release no GitHub, com notas geradas automaticamente. A primeira versão será `v0.1.0`. Nas próximas, adicione a label `release:major` ou `release:minor` ao PR antes do merge para incrementar o componente correspondente; sem essas labels, a versão patch é incrementada. Se ambas estiverem presentes, prevalece `release:major`. As labels devem ser criadas no repositório antes de serem usadas.

Se o workflow **Release** falhar, corrija a causa e execute novamente o mesmo workflow na aba **Actions**; a tag criada para aquele PR será reutilizada. O workflow requer permissão de escrita em conteúdo do repositório.

## Tipografia

Os títulos e números usam Barlow Condensed Black, distribuída sob a [SIL Open Font License](assets/fonts/OFL.txt); a fonte é servida pelo próprio projeto.
