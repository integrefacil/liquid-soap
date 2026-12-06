# Calculadora de Sabão Líquido Concentrado

Painel administrativo SPA/PWA em HTML, CSS e JavaScript puros para calcular as proporções e o custo de produção de sabão líquido concentrado a partir de óleo vegetal de cozinha reciclado.

**App online:** https://integrefacil.github.io/liquid-soap/

## Funcionalidades

- Calculadora bidirecional: altere qualquer insumo e os demais são recalculados.
- Meta de produção: informe o volume final desejado em ml.
- Visão de preços (`#precos`): cadastre o preço por litro (líquidos) ou por quilo (sólidos) de cada insumo.
- Custo por insumo na calculadora, com total da receita, custo por litro de concentrado e por balde de 5 L.
- Painel administrativo com sidebar colapsável para ícones, navegação por hash e icon buttons.
- Resumo de rendimento em baldes de 5 L (dose leve e dose pesada).
- Guia passo a passo com os valores recalculados injetados no texto.
- Valores exibidos como inteiros, preservando a proporção química.
- Alerta de segurança quando a soda cáustica passa de 500 g.
- Tema claro/escuro, fonte Inter e persistência do estado em `localStorage`.
- Interface baseada em Basecoat (estilo Luma) com tokens do preset shadcn `b6tOz1yIk` (olive).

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

A visão `#diluicao` monta o lote de sabão líquido a partir do volume final desejado em litros (padrão 1 litro; aceita decimais como 2,5, além dos atalhos 1/2/5/10 L):

- **Xarope** = volume final ÷ (1 + proporção).
- **Água (X)** = volume final − xarope.
- **Sal** = dose (g/L) × volume final ÷ 1000.

Proporções: `1:1`, `1:2` (padrão) e `1:3` de xarope:água. Exemplo para 1 L em 1:2 com 10 g/L: **333 ml de xarope + 667 ml de água + 10 g de sal**.

Doses de sal: 10 g/L (início seguro), 15 g/L (padrão), 20 g/L (forte) e teto de 30 g/L. Acima de 30 g/L o sal passa do pico da curva e o sabão tende a afinar, separar e perder eficácia (salting-out). Este xarope é à base de soda (sabão de sódio) e álcool, então a margem de sal é menor: comece com 10 g/L e suba aos poucos.

A tela também mostra o equivalente em salmoura 20% (`1 g de sal ≈ 4,36 ml`) e em colheres de chá rasas (`1 colher ≈ 5,7 g`), além de avisar quando o xarope necessário passa do concentrado disponível na calculadora.

## Custos de produção

A visão `#precos` guarda os preços em `localStorage` (chave `sabao_prices`):

- Líquidos (óleo, álcool, águas e aromatizador): preço por litro (R$/L).
- Sólidos (soda e açúcar): preço por quilo (R$/kg).

O custo de cada insumo é `quantidade em ml ou g ÷ 1000 × preço`. A calculadora exibe o custo ao lado de cada item e, no resumo, o total da receita, o custo por litro de concentrado e o custo por balde de 5 L nas doses leve e pesada.

Insumos sem preço informado ficam fora do total, e a interface avisa quantos ainda faltam.

## Uso local

Abra `index.html` no navegador. Calculadora e preços são visões da mesma SPA (`#calculadora` e `#precos`). Não há build, dependências ou servidor.

## Basecoat e tema

A interface usa [Basecoat](https://basecoatui.com/) 1.3.0 com o estilo **Luma**, servido localmente em `vendor/basecoat/`. Os tokens de cor, raio e sidebar vêm do preset shadcn `b6tOz1yIk` (**olive**, fonte Inter, ícones Lucide) em `theme-olive.css`. A fonte Inter também é local, em `fonts/`.

## PWA

O app é instalável e funciona offline:

- `manifest.webmanifest` define nome, ícones, modo `standalone` e o atalho para `./#precos`.
- No `install`, o `sw.js` baixa da rede e cacheia o app shell, incluindo Basecoat, tema e fontes.
- Depois do primeiro carregamento, a navegação e os assets são servidos pelo cache; quando há rede, os assets são atualizados em segundo plano.
- Botão **Instalar app** aparece quando o navegador suporta a instalação. No iPhone/iPad, use **Compartilhar > Adicionar à Tela de Início**.

Service worker e manifest exigem HTTPS ou `localhost`. Para testar localmente:

```bash
python3 -m http.server 8099
```

Depois acesse `http://localhost:8099/`.

## Segurança

Soda cáustica é corrosiva. Use luvas, óculos de proteção e local ventilado. Adicione sempre a soda sobre a água, nunca o contrário.
