---
name: "Auriponto"
description: "Painel de atendimentos e atlas auricular de bolso."
colors:
  forest: "#17352B"
  sage: "#3C6B1C"
  sageSoft: "#EDF7DC"
  lime: "#B5F04A"
  ink: "#14281F"
  champagneSoft: "#FFF2C9"
  pointSurface: "#0955A0"
  pointHidden: "#643A93"
  pointPending: "#A5490C"
  pointSelected: "#244133"
  success: "#2F6F4E"
  successSoft: "#E4F1EA"
  warning: "#85520D"
  warningSoft: "#FAF0DC"
  danger: "#A63A3A"
  dangerSoft: "#F9E6E6"
  info: "#355E70"
  infoSoft: "#E5EFF3"
  background: "#F5F7F4"
  surface: "#FFFFFF"
  surfaceMuted: "#EDF1EC"
  text: "#14241D"
  textSecondary: "#44564E"
  textMuted: "#5C6C64"
  border: "#E7ECE7"
  borderStrong: "#CDD7CF"
  dark-headerBg: "#18181B"
  dark-sage: "#B5F03C"
  dark-sageSoft: "#222226"
  dark-forestText: "#F4F4F5"
  dark-background: "#0E0E10"
  dark-surface: "#18181B"
  dark-surfaceMuted: "#222226"
  dark-text: "#F4F4F5"
  dark-textSecondary: "#B4B4BB"
  dark-textMuted: "#8E8E96"
  dark-border: "#2E2E33"
  dark-borderStrong: "#6E6E78"
  dark-success: "#6FCF97"
  dark-successSoft: "#24322C"
  dark-warning: "#F2B84B"
  dark-warningSoft: "#372E22"
  dark-danger: "#FF7A7A"
  dark-dangerSoft: "#382628"
  dark-info: "#7DB4FF"
  dark-infoSoft: "#262E3B"
  dark-dock: "#18181B"
typography:
  display:
    fontFamily: "Nunito"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: "34px"
    letterSpacing: "-0.5px"
  h1:
    fontFamily: "Nunito"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: "30px"
    letterSpacing: "-0.3px"
  h2:
    fontFamily: "Nunito"
    fontSize: "19px"
    fontWeight: 800
    lineHeight: "25px"
    letterSpacing: "-0.2px"
  h3:
    fontFamily: "Nunito"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: "23px"
  body:
    fontFamily: "Nunito"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "22px"
  bodyMedium:
    fontFamily: "Nunito"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: "22px"
  caption:
    fontFamily: "Nunito"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  label:
    fontFamily: "Nunito"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: "18px"
    letterSpacing: "0.1px"
  micro:
    fontFamily: "Nunito"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: "16px"
    letterSpacing: "0.3px"
  button:
    fontFamily: "Nunito"
    fontSize: "14px"
    fontWeight: 800
rounded:
  sm: "8px"
  md: "14px"
  lg: "18px"
  xl: "24px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  xxl: "24px"
  xxxl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.sage}"
    textColor: "{colors.surface}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "11px 16px"
  button-forest:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.surface}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "11px 16px"
  button-secondary:
    backgroundColor: "{colors.sageSoft}"
    textColor: "{colors.forest}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "11px 16px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "11px 16px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "11px 16px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.surface}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "11px 16px"
  input-search:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.textSecondary}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "7px 13px"
  chip-active:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "7px 13px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  card-point:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "14px"
  dock:
    backgroundColor: "{colors.forest}"
    rounded: "{rounded.xl}"
    padding: "0 8px"
    height: "70px"
  atlas-shortcut:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    typography: "{typography.h3}"
    rounded: "21px"
    padding: "14px"
  period-active:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 8px"
---

# Design System: Auriponto

## Overview

**Creative North Star: "Atlas de bolso"**

O Auriponto aproxima duas tarefas que cabem no intervalo entre atendimentos. A pessoa confere a agenda e abre o mapa da orelha em um toque. O cabeçalho verde-floresta identifica a tela, e o verde-lima guia o olhar até o período, a aba ou o atalho em destaque.

A marca desenha o pavilhão auricular com dois traços arredondados e um ponto. No atlas, o desenho ganha volume com tons de pele e linhas finas que ligam a anatomia aos códigos nas margens. Os mesmos códigos reaparecem na lista e na ficha, para que a pessoa possa passar da imagem ao texto sem perder a referência.

**Key Characteristics:**

- Cabeçalho curvo com faixa diagonal perfurada no canto direito.
- Nunito em títulos, dados, códigos e controles. Outfit só no nome do app.
- Curva lima com marcadores que distinguem os períodos com atendimentos.
- Cartões de leitura rápida e barra inferior com cinco destinos.

## Colors

### Primary

O verde-floresta (`forest`) sustenta o cabeçalho, a barra de navegação e as opções selecionadas sobre fundo claro. O verde-oliva (`sage`) identifica o botão principal, as ações de seção e o foco dos campos. O tom de folha clara (`sageSoft`) acolhe iniciais e códigos.

### Secondary

O verde-lima (`lime`) destaca a consulta ao atlas e a escolha de período. O tom palha (`champagneSoft`) aparece em ícones de protocolos favoritos.

**The Lime Rule.** Sobre fundo lima, use a tinta escura de `ink`. Sobre o verde-floresta, use o lima para traçar a curva e sublinhar a aba ativa.

### Tertiary

O mapa usa azul para a superfície, violeta para projeções sob as dobras e âmbar para a revisão pendente. O ponto selecionado passa a verde-escuro dentro de um anel lima. A forma geométrica permanece visível.

Nos selos, combine o texto de estado (`success`, `warning`, `danger` ou `info`) com o fundo suave correspondente. Nos avisos, a cor de estado fica no ícone (e na borda, quando o aviso é temporário), e o texto usa as cores comuns. O selo de revisão e o aviso de bloqueio mantêm o significado mesmo quando a seleção muda a cor do ponto.

### Neutral

O fundo cinza separa as superfícies brancas. Use `text` para nomes e conteúdo, `textSecondary` para descrições e `textMuted` para legendas e pistas de busca. Reserve `borderStrong` para contornos que precisam se destacar das divisórias comuns.

O modo escuro usa grafite neutro, sem verde nos fundos. Os valores com prefixo `dark-` registram os principais pares, e os tons `Soft` já aparecem misturados com o cartão (14% da cor). Obtenha a paleta ativa em `useTheme()`. Nenhum componente declara cor própria, com exceção do mapa histórico e das bandeiras.

**The Dark Lime Rule.** No escuro, o lima #B5F03C com tinta #111113 fica para a ação principal, a aba ativa, o filtro selecionado, a linha do gráfico, o ponto escolhido e links curtos. Use no máximo um botão lima cheio por área.

## Typography

A família Nunito usa cinco pesos carregados em `app/_layout.tsx`. O peso 600 atende destaques pontuais em legendas e avisos. A escala abaixo indica corpo e entrelinha nas unidades lógicas do app. Os valores em px no cabeçalho deste arquivo representam essas mesmas medidas.

| Estilo | Corpo / linha | Peso | Uso |
| --- | --- | --- | --- |
| `display` | 28 / 34 | 800 | Total de atendimentos e título de protocolo |
| `h1` | 24 / 30 | 800 | Título de tela, ajustado para 23 no cabeçalho curvo |
| `h2` | 19 / 25 | 800 | Saudação e identificação do ponto |
| `h3` | 17 / 23 | 700 | Nomes nos cartões, seções e atalhos |
| `body`, `bodyMedium` | 15 / 22 | 400, 500 | Descrição e resumo de uma linha |
| `caption`, `label` | 13 / 18 | 400, 700 | Fonte, horário, rótulo e ação curta |
| `micro` | 12 / 16 | 700 | Data e metadados compactos |

**The Nunito Rule.** Mantenha o nome em destaque e a descrição em peso regular. Nos cartões do atlas, deixe o código à vista mesmo quando o nome ocupar mais de uma linha.

## Layout

O conteúdo tem margens laterais de 16. A busca e seus controles ficam a 8 de distância. Entre os blocos do atlas, use 12. Entre seções do painel, use 20. O cabeçalho ocupa toda a largura e centraliza seu conteúdo.

| Largura disponível | Margem | Conteúdo |
| --- | --- | --- |
| Até 359 | 12 | Uma coluna |
| De 360 a 599 | 16 | Uma coluna, barra inferior flutuante |
| De 600 a 1023 | 24 | Duas colunas |
| A partir de 1024 | 24 | Menu lateral, conteúdo até 1200 |

As faixas ficam em `src/theme/layout.ts` e chegam às telas por `useResponsive()`. Toda área de toque tem pelo menos 48 × 48. A fonte do sistema pode chegar a 200%: títulos crescem até 1,5 vez e o cabeçalho até 1,3. Só fileiras de filtros rolam na horizontal, com um filtro parcialmente visível.

O mapa usa 49,5% da altura da janela no celular, com mínimo de 340 e máximo de 460. No tablet, usa 542. A coluna do mapa recebe 1,28 parte para cada parte da lista. No celular, uma seleção individual aproxima a ficha pela rolagem. O painel reserva 110 ao fim da rolagem e o atlas reserva 135 no celular. A barra respeita a área segura inferior.

## Elevation & Depth

Os cartões usam a sombra curta `sm`. As mensagens temporárias usam `md` e o formulário de criação clínica usa `lg`. A sombra da barra se estende mais abaixo, com deslocamento vertical de 12, raio de 22 e opacidade de 16%. O relevo da orelha vem dos gradientes do próprio vetor.

**The Card Rule.** Escolha a sombra leve para destacar um cartão ou a borda fina para delimitar sua versão plana.

## Shapes

O cabeçalho arredonda apenas os cantos inferiores (36). A faixa translúcida em diagonal (34°) fica recortada no canto superior direito, atrás dos controles. Quatro círculos escuros formam as perfurações. Preserve as proporções da marca em `src/components/brand/AuriLogo.tsx`.

Campos e botões compartilham o raio médio (14). Os cartões usam 18, os atalhos do painel usam 21 e o mapa e a barra inferior usam 24. Filtros, períodos e selos têm extremidades redondas. O avatar é circular.

## Components

### Cabeçalho e gráfico

As abas do cabeçalho encostam na borda inferior. A ativa combina texto branco e uma faixa lima (6 de altura, até 145 de largura). Na agenda e nas fichas, preserve espaço para voltar quando houver navegação de retorno.

A curva do painel representa sessões concluídas no período escolhido. Desenhe o traço lima (2,8) sobre um preenchimento que se dissipa até a base. Marque valores positivos com círculos maiores, borda branca e guia vertical. Use círculos vazados nos zeros. A altura padrão é 123, cai para 94 em janelas com menos de 740 de altura e chega a 155 no tablet em altura normal.

Ao trocar o período, a onda na tela se transforma na próxima em 500 ms, inclusive quando a troca é interrompida por outro toque. As marcas antigas somem no começo e as novas entram no fim. O traço da esquerda para a direita acontece só na abertura.

### Atendimento

São seis etapas: paciente, queixa, pontos, aplicação, resposta e revisão. O progresso fica no topo e as ações ficam presas embaixo, acima do teclado. A partir de 600 de largura, cada etapa usa duas colunas.

A escolha começa pela condição. Cada linha traz o nome do protocolo e os pontos por escrito. Depois da escolha, `PointList` mostra nome, código e lugar de cada ponto. Tocar num nome acende o ponto na orelha, recua os outros e repete nome e lugar no rodapé do mapa. A mesma lista aparece na ficha do protocolo, na revisão e no registro salvo.

### Avisos

`Notice` é um cartão comum com ícone de estado, título curto opcional e texto. A versão `quiet` tira o cartão e serve para notas. Use `warning` só quando a pessoa precisa fazer algo. O aviso temporário tem fundo sólido e borda de 1,5 na cor do estado, para se destacar do verde, do branco e do grafite. No celular ele desce do topo, ao centro; no computador fica no canto superior direito. Espera de 3 a 6 segundos conforme o texto e pode ser fechado. A faixa de conexão ocupa a área segura do topo e só aparece sem conexão ou com alterações pendentes.

### Movimento

Duas curvas servem o app inteiro: entradas em (0.16, 1, 0.3, 1) e deslocamentos em (0.65, 0, 0.35, 1). Nada quica. No máximo dois elementos destacados se movem ao mesmo tempo. Com movimento reduzido, os estados trocam sem deslocamento. Constantes em `src/theme/motion.ts`.

### Atalhos e cartões

No painel, “Consultar atlas” usa a marca sobre um quadrado escuro e uma seta diagonal. “Nova sessão” usa um estetoscópio em fundo claro e aparece para perfis com acesso a pacientes. Toda a área do atalho responde ao toque.

O cartão padrão tem espaço interno de 16. Na agenda, agrupe iniciais, nome e motivo acima de uma divisória. Abaixo dela, mantenha horário, duração e situação. Na lista do atlas, abra espaço para o código à esquerda e a seta à direita. Ao pressionar um cartão interativo, a escala passa a 0,992 e a opacidade a 92%.

### Botões, campos e filtros

O botão médio tem altura mínima de 48, texto de 14 em peso 800 e espaço interno de 11 na vertical e 16 na horizontal. O pequeno começa em 42 e o grande em 48. A pressão reduz a opacidade para 85%. Durante o carregamento, o indicador substitui o rótulo e o botão fica desabilitado, com opacidade de 55%.

Use `primary` para uma ação principal, `forest` para abrir a ficha ou avançar, `secondary` para ações complementares, `outline` para alternativas com contorno, `ghost` para limpar filtros e `danger` para ações como sair da conta.

A busca tem altura mínima de 48, lupa à esquerda e borda de 1. O foco muda a borda para verde-oliva no tema claro. Em caso de erro, a borda e a mensagem usam a cor de erro. Filtros em cápsula têm altura mínima de 40. O fundo verde-floresta e o texto claro indicam seleção. Os selos apenas informam o estado.

### Atlas auricular

A escola chinesa é a opção inicial. Trocar de escola limpa busca, filtros e pontos selecionados e volta à face anterior. Os controles de lado e face formam dois pares independentes. A orientação acompanha o lado da pessoa.

Mantenha os códigos nas margens, ligados aos pontos por traços finos. Círculos representam superfície e losangos indicam projeções. Faixas translúcidas mostram regiões. Os controles de ampliar, reduzir e restaurar ocupam o canto inferior direito. Toque no ponto ou no código para mostrar nome, localização, fonte, favorito e acesso à ficha. Exiba o aviso de uso clínico bloqueado quando houver revisão pendente.

### Barra inferior

Distribua Início, Atlas, Pacientes, Protocolos e Perfil em cinco áreas iguais. A barra tem altura de 70 e largura máxima de 430. O destino selecionado recebe fundo translúcido, ícone branco em destaque e traço lima (17 × 3,5). O indicador desliza entre os destinos em 250 ms, sem mola. A partir de 1024 de largura ela dá lugar ao menu lateral.

### Menu lateral

`SideNav` aparece no computador em todas as telas, menos na entrada e nos formulários (novo atendimento, cadastro, anamnese e edição de protocolo), onde um toque perderia o preenchimento. Usa `surface` com borda à direita. A partir de 1280 tem 244 de largura e mostra ícone e nome; de 1024 a 1279 tem 100, com o nome pequeno embaixo do ícone. O destino atual recebe fundo suave e texto em peso 800. O lima fica só no botão “Novo atendimento”. As telas do menu usam `root` em `Screen` e dispensam o voltar.

### Assistente

É uma conversa: a pergunta à direita, a resposta à esquerda com a marca. A resposta segue sempre a mesma ordem: aviso médico, texto, orelha, lista de pontos, protocolos, fontes e próximas perguntas. A partir de 1280 a orelha fica ao lado e acompanha a rolagem. Uma pergunta nova sobe para o topo da tela. Conteúdo em revisão clínica é dito no próprio texto.

### Relatórios

O documento usa a mesma orelha do atlas, com zonas em lima e códigos nas margens. No computador, a prévia fica ao lado da lista de modelos. Fichas antigas, feitas em outra revisão do atlas, mantêm o desenho com que foram salvas.

## Do's and Don'ts

- Do — Mostre o lado e a face durante a consulta ao mapa.
- Do — Repita na ficha o código do ponto escolhido e identifique a fonte.
- Do — Preserve o nome acessível e o estado selecionado de cada destino da barra.
- Don't — Não misture pontos das escolas chinesa e francesa na mesma vista.
- Don't — Não use apenas a cor para indicar profundidade ou revisão pendente.
- Don't — Não apresente uma posição ilustrada como validação clínica.
