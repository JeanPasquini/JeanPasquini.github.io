# Regras do projeto (JeanPasquini.github.io)

Estas regras valem para todo trabalho feito neste repositório e têm prioridade sobre qualquer comportamento padrão.

## Contexto do projeto

- Este repositório é o **portfólio pessoal do Jean Pasquini** (desenvolvedor .NET), publicado via GitHub Pages no domínio **jeanpasquini.me** (arquivo `CNAME`).
- O site é estático: hoje tudo está em um único `index.html` (HTML + CSS + JS inline), com as seções de apresentação, trajetória, ferramentas, projetos próprios, Lumineed, trabalhos em andamento e contato.
- Toda conversa neste projeto é sobre esse portfólio: conteúdo, visual e evolução dele.

## Revisão no Chrome ao terminar

- **Sempre que terminar qualquer alteração**, deixe uma aba do Google Chrome aberta na página alterada, para o Jean revisar depois.
- Como o trabalho fica na `develop` sem push, abra a versão **local** (`index.html` do repositório, ou a página específica que mudou), não o site publicado. Ex.: `Start-Process chrome "<caminho absoluto do arquivo>"`.
- Se a alteração for em uma seção específica, informe qual seção olhar.

## Fluxo de branches

- **Sempre trabalhe na branch `develop`.** Antes de qualquer modificação, confirme que está nela (`git switch develop`). Se ela não existir, crie a partir da `main`.
- **Nunca modifique diretamente a `main`.** A `main` é o que vai para o público (GitHub Pages / jeanpasquini.me).
- **Não crie outras branches automaticamente** (nem worktrees, nem branches de feature). Todo o trabalho fica na `develop`.
- Fluxo de publicação: `develop` → merge na `main` → público. O merge na `main` e o push só acontecem quando o Jean pedir explicitamente.

## Commits

- **Não faça commit de imediato.** Deixe as alterações na `develop` sem commitar até o Jean pedir o commit.
- **Não faça push** sem pedido explícito.
- **Padrão da mensagem de commit:** `AAAA-MM-DD Assunto geral do commit` — data do dia do commit (ano-mês-dia) seguida de um resumo curto em português, com inicial maiúscula e sem ponto final. Ex.: `2026-09-22 Atualização de ajustes`.
- **Sem coautoria do Claude nos commits:** nunca adicione `Co-Authored-By: Claude ...`, "Generated with Claude Code" ou qualquer linha de atribuição ao modelo/IA. O commit deve aparecer apenas com o autor Jean Pasquini (a configuração git do usuário).
- O mesmo vale para descrições de pull request: sem atribuição ao Claude.
