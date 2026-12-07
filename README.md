# Calculadora de Sabão Líquido Concentrado

Painel administrativo SPA/PWA em React para calcular as proporções e o custo de produção de sabão líquido concentrado a partir de óleo vegetal de cozinha reciclado.

**App online:** https://integrefacil.github.io/liquid-soap/

## Funcionalidades

- Calculadora bidirecional: altere qualquer insumo e os demais são recalculados.
- Meta de produção: informe o volume final desejado em ml.
- Produção (`#/`) com abas **Cálculo** e **Modo de preparo** (guia passo a passo).
- Visão de diluição (`#/diluicao`): três concentrações (econômico, ideal e mais concentrado) com água e sal calculados automaticamente, em abas **Cálculo** e **Como preparar**.
- Visão de preços (`#/precos`): cadastre o preço por litro (líquidos) ou por quilo (sólidos) de cada insumo.
- Custo por insumo na calculadora, com total da receita, custo por litro de concentrado e por balde de 5 L.
- Painel administrativo com sidebar colapsável para ícones, navegação por hash e icon buttons.
- Resumo de rendimento em baldes de 5 L (dose leve e dose pesada).
- Guia passo a passo com os valores recalculados injetados no texto.
- Valores exibidos como inteiros, preservando a proporção química.
- Alerta de segurança quando a soda cáustica passa de 500 g.
- Tema claro/escuro, fonte Inter e persistência do estado em `localStorage`.
- Interface em React Aria + shadcn/ui com o preset **Luma + Emerald** e visual de painel inspirado no bloco `dashboard-01`.

## Stack

- **React 19** + **TypeScript** + **Vite 8**
- **React Aria Components** para todos os controles interativos (sem Radix e sem controles nativos soltos)
- **shadcn/ui** como sistema visual (tokens, `cva`, `cn`)
- **Tailwind CSS 4** com tema CSS-first (`@theme`), tokens Luma/Emerald (base Zinc) e fonte Inter local
- **React Hook Form** + **Zod** para validação reativa de todos os formulários
- **React Router** (`HashRouter`) para as três visões
- **vite-plugin-pwa** para manifesto e service worker

Os dados continuam nas mesmas chaves de `localStorage` (`sabao_state`, `sabao_prices`, `sabao_theme`), então quem já usava a versão anterior não perde a receita nem os preços. A concentração escolhida fica em `sabao_concentracao` e o volume em `sabao_diluicao` (em litros; o formato antigo em ml é migrado).

## Proporções base

Referência calibrada para 100 ml de óleo usado:

| Insumo | Quantidade |
| :--- | ---: |
| Óleo vegetal usado | 100 ml |
| Soda cáustica em escamas | 20 g |
| Água fria | 40 ml |
| Álcool etílico | 80 ml |
| Açúcar refinado | 15 g |
| Água fervendo | 450 ml |
| Água sanitária | 30 ml |
| Aromatizador (opcional) | 12 ml |
| Volume final do concentrado | 712 ml |

O fator de escala é `F = valor informado / quantidade base do insumo`. Todos os outros valores seguem `base × F`.

## Dosagem

- Limpeza leve: 35 ml (7 tampinhas PET) por balde de 5 L, equivalente a 7 ml por litro.
- Limpeza pesada / canil: 50 ml (10 tampinhas PET) por balde de 5 L, equivalente a 10 ml por litro.

## Diluição e engrossamento com sal

A visão `#/diluicao` pergunta o **volume final** (atalhos de 1, 2, 3, 5 e 10 L) e a **concentração**. O app calcula quanto concentrado, água e sal colocar.

| Concentração | Concentrado : água | Por 1 L: concentrado | Água | Sal | Sal no sabão diluído |
| :--- | :--- | ---: | ---: | ---: | ---: |
| Econômico | 1:3 | 250 ml | 750 ml | 7,5 g | 0,75% (7,5 g/L) |
| Ideal | 1:2 | 333 ml | 667 ml | 10 g | 1% (10 g/L) |
| Mais concentrado | 1:1,5 | 400 ml | 600 ml | 12 g | 1,2% (12 g/L) |

- **Concentrado** = volume final ÷ (1 + proporção).
- **Água** = volume final − concentrado.
- **Sal** = 3% da massa de concentrado (`1 ml ≈ 1 g`), então a dose por litro cresce com a concentração.

A faixa segura de sal é **0,2% a 2%** da massa do sabão diluído ([Classic Bells](https://classicbells.com/soap/liquidSoapDiluting.asp)). Acima do pico da curva o sal não engrossa: o sabão fica turvo, afina e separa (salting-out).

A tela mostra o equivalente em salmoura 20% (`1 g de sal ≈ 4,36 ml`) e em colheres de chá rasas (`1 colher ≈ 5,7 g`). A diluição é um cálculo independente: não depende do resultado atual da calculadora, então pode ser usada para qualquer lote.

## Custos de produção

A visão `#/precos` guarda os preços em `localStorage` (chave `sabao_prices`):

- Líquidos (óleo, álcool, águas e aromatizador): preço por litro (R$/L).
- Sólidos (soda e açúcar): preço por quilo (R$/kg).

O custo de cada insumo é `quantidade em ml ou g ÷ 1000 × preço`. A calculadora exibe o custo ao lado de cada item e, no resumo, o total da receita, o custo por litro de concentrado e o custo por balde de 5 L nas doses leve e pesada.

Insumos sem preço informado ficam fora do total, e a interface avisa quantos ainda faltam. Os campos aceitam vírgula ou ponto (ex.: `6,50`).

## Uso local

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm run preview  # serve o build localmente
npm run typecheck
```

As visões usam hash: `#/` (produção), `#/diluicao` e `#/precos`. Links antigos (`#calculadora`, `#diluicao`, `#precos`) continuam funcionando.

## Tema

Os tokens de cor, raio e sidebar do preset shadcn `b2D1Xjv9e` (estilo **Luma**, tema **Emerald**, base **Zinc**) estão em `src/index.css` como variáveis CSS e são expostos ao Tailwind via `@theme inline`. O layout segue o visual do bloco `dashboard-01`: sidebar inset, painel arredondado, header com breadcrumb e cards de KPI. A fonte Inter é local, em `src/assets/fonts/`, e os ícones são Lucide.

## PWA

O app é instalável e funciona offline:

- `vite-plugin-pwa` gera `manifest.webmanifest` e `sw.js` no build.
- O manifesto define nome, ícones, modo `standalone`, `start_url` relativo e o atalho para `#/precos`.
- O service worker faz pré-cache do app shell (JS, CSS, HTML, fontes e ícones) e atualiza em segundo plano.
- Botão **Instalar app** aparece quando o navegador suporta a instalação. No iPhone/iPad, use **Compartilhar > Adicionar à Tela de Início**.

Service worker e manifest exigem HTTPS ou `localhost`. Para testar o build:

```bash
npm run build
npm run preview
```

## Deploy

O push na `main` dispara `.github/workflows/deploy.yml`, que roda `npm ci`, `npm run build` e publica `dist/` no GitHub Pages. Em **Settings > Pages**, a fonte deve ser **GitHub Actions**.

## Segurança

Soda cáustica é corrosiva. Use luvas, óculos de proteção e local ventilado. Adicione sempre a soda sobre a água, nunca o contrário.
