---
trigger: always_on
---

# Regras do Projeto — Compêndio de Reino V&K (Pathfinder 2e)

## Fonte de Verdade e Fidelidade
- O arquivo `docs/regras-vk.md` (em sintaxe Scribe pf2.tools) é a única fonte oficial de regras, textos, tabelas e valores numéricos.
- Nunca resuma, omita, reescreva livremente ou invente regras, CDs, custos em PR, Materiais, pré-requisitos, traços ou efeitos.
- Preserve rigorosamente a terminologia oficial em PT-BR (New Order / Remaster V&K), incluindo: PR, Desordem, Ruína (Corrupção, Crime, Deterioração, Conflito), Renome, Fama, Infâmia, Bônus de Liderança, Perícias Especializadas, Mapa Urbano e os nomes exatos de atividades, talentos e estruturas.
- Todo o texto da interface, rótulos, mensagens e documentação deve estar em português do Brasil (PT-BR).

## Arquitetura e Dados
- Separe dados de interface: extraia `docs/regras-vk.md` para arquivos JSON estruturados em `src/data/` via script automatizado (em `scripts/`), sem copiar regras manualmente para dentro de componentes React.
- Todo bloco `item(...)`, `note(...)`, `rules(...)`, `math(...)` e toda tabela Markdown do documento-fonte deve ser preservado na conversão.
- Sempre execute e mantenha um script de validação automatizado após qualquer mudança no parser para confirmar que nenhum item ou tabela foi perdido.

## Stack e Interface
- Stack padrão: Vite + React + TypeScript + Tailwind CSS (site 100% estático, sem backend).
- Design responsivo (mobile-first) otimizado para consulta rápida em mesa de RPG (desktop e celular).
- Estética de pergaminho/fantasia sóbria com alta legibilidade, contraste adequado e alternância opcional para modo escuro.
- Links internos de regras (ex.: referência a uma atividade dentro de uma estrutura) devem abrir navegação direta ou painel/modal rápido sem perder os filtros ativos do usuário.
- Configure o build para funcionar corretamente em subcaminhos de deploy estático no GitHub Pages (`base: './'` ou nome do repositório no `vite.config`).