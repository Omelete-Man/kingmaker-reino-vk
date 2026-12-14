---
trigger: always_on
---

# Guia Visual — Estilo Pathfinder 2e (Kingmaker / Remaster)

## Tipografia (Fontes Locais de Pathfinder 2e + Fallback)
- Antes de configurar o CSS, inspecione todos os arquivos de fonte presentes em `public/fonts/` (`.ttf`, `.otf`, `.woff2`).
- Gere declarações `@font-face` em `src/styles/fonts.css` carregando primeiro `local(...)` e depois `url('/fonts/nome-do-arquivo')` com `font-display: swap`.
- Mapeie automaticamente as fontes encontradas em `public/fonts/` para as variáveis tipográficas do Tailwind conforme o papel de cada uma no layout oficial de Pathfinder 2e:
  - **Títulos de capítulo e seção** (`--font-display`): use a fonte serifada display (ex.: *Taroca* ou similar encontrada em `public/fonts/`); fallback `'Cinzel', Georgia, serif`.
  - **Cabeçalhos de blocos `item`, níveis e etiquetas de traços** (`--font-heading`): use a fonte condensada/geométrica em caixa alta (ex.: *FF Good*, *Gin*, *Pathfinder* ou similar encontrada em `public/fonts/`); fallback `'Oswald', sans-serif`.
  - **Corpo de texto e descrições de regras** (`--font-body`): use a fonte serifada de leitura (ex.: *Sabon* ou similar encontrada em `public/fonts/`); fallback `'Crimson Pro', Georgia, serif`.
  - **Tabelas, filtros e calculadoras** (`--font-ui`): use fonte sans-serif limpa com `tabular-nums` (ex.: *FF Good* regular ou `'Barlow', sans-serif`).
  - **Ícones de ação (se houver fonte de ícones em `public/fonts/`):** configure classe dedicada caso exista um arquivo de glifos do PF2e.
- Carregue `Cinzel`, `Oswald`, `Crimson Pro` e `Barlow` via Google Fonts apenas como fallback caso alguma família não esteja presente em `public/fonts/`.
## Paleta de Cores
### Tema Claro (Padrão — Pergaminho Pathfinder)
- Fundo da página: `#F6F1E4` (pergaminho claro com textura sutil opcional em CSS puro, sem imagens pesadas)
- Superfície de cartões/blocos: `#FBF8F1` com borda `#D8CCA8`
- Fundo de quadros laterais (`note` / `rules`): `#EDE4CE`
- Texto principal: `#1F1A17` | Texto secundário: `#574D45`
- Primária (Bordô Paizo): `#5E0000` (hover `#7A1414`)
- Secundária (Verde Kingmaker/Remaster): `#234B3A` (usada em cabeçalhos de destaque, tags de fase ou indicadores de sucesso)
- Acento (Dourado/Ocre): `#C5A059` e `#D8BE82`

### Tema Escuro (Opcional — Couro e Bronze)
- Fundo da página: `#181512` | Cartões: `#221E1A` | Quadros: `#2B2520`
- Texto principal: `#EFE6D5` | Texto secundário: `#B8AC99`
- Primária: `#A8322D` | Secundária: `#3D7A5F` | Acento: `#D4B06A`

## Componentes Icônicos do PF2e
- **Blocos de Regra (`item`):**
  - Linha de cabeçalho flexível: Nome da regra à esquerda e `TIPO / NÍVEL` à direita, ambos em fonte condensada em caixa alta e cor bordô.
  - Divisória horizontal grossa (`2px solid #5E0000`) logo abaixo do cabeçalho.
  - Barra de **Trait Badges**: retângulos compactos, fundo `#522E2C`, texto `#FFFFFF`, fonte condensada em caixa alta (`11px–12px`), borda de `2px solid #D8BE82`. Use fundo `#234B3A` para traços de estrutura *Cívico*/*Infraestrutura* se ajudar na escaneabilidade, mantendo a borda dourada.
  - Metadados (**Pré-requisitos**, **Requerimentos**, **Lotes**, **Custo**, **Construção**, **Aprimora De/Para**, **Bônus de Item**, **Ruína**, **Efeitos**) e graus de sucesso (**Sucesso Crítico**, **Sucesso**, **Falha**, **Falha Crítica**, **Especial**) com recuo deslocado (*hanging indent*) e espaçamento claro entre blocos.
- **Tabelas:**
  - Cabeçalho com fundo `#5E0000`, texto `#FBF8F1` em caixa alta e fonte condensada.
  - Linhas alternadas (`#FBF8F1` e `#EFE7D3` no tema claro) e bordas sutis `#D8CCA8`.
  - Notas de rodapé da tabela em itálico e tamanho menor logo abaixo.
- **Caixas Especiais:**
  - `note`: fundo `#EDE4CE`, bordas superior e inferior grossas (`3px solid #234B3A`) e título em `Cinzel`.
  - `rules`: fundo `#EFE9DA`, barra lateral esquerda grossa (`4px solid #5E0000`).
  - `math`: bloco centralizado com fundo `#F0E8D5`, borda dupla fina `#C5A059` e fórmula em negrito/monoespaçada legível.

## Usabilidade em Mesa
- Mantenha a estética de livro de RPG sem sacrificar a velocidade: filtros, barra de busca e calculadoras devem ser limpos, responsivos e fáceis de tocar no celular.
- Ao construir a Etapa 2, use o navegador embutido para inspecionar o contraste de leitura, o alinhamento dos blocos `item` e a exibição das tabelas no desktop e em largura mobile (390px).