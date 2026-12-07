# Regras do projeto (JeanPasquini.github.io)

Estas regras valem para todo trabalho feito neste repositório e têm prioridade sobre qualquer comportamento padrão.

## Contexto do projeto

- Este repositório é o **portfólio pessoal do Jean Pasquini** (desenvolvedor .NET), publicado via GitHub Pages no domínio **jeanpasquini.me** (arquivo `CNAME`).
- O site é estático: `index.html` com o conteúdo, `assets/css/style.css`, `assets/js/main.js` (GSAP + ScrollTrigger e Lenis via CDN) e imagens em `assets/img/`. Seções: apresentação, sobre, trajetória, stack, Lumineed, LinkedIn, neste momento e contato.
- Toda conversa neste projeto é sobre esse portfólio: conteúdo, visual e evolução dele.

## Revisão no Chrome ao terminar

- **Sempre que terminar qualquer alteração**, deixe uma aba do Google Chrome aberta na página alterada, para o Jean revisar depois.
- Use **somente o perfil "Jean" do Chrome** (conta pessoal Hotmail do Jean), que é o diretório de perfil `Default`. Nunca abra em outro perfil (estudante, Roblox, Afiliado, Lumineed, Roberto Pato).
- Como o trabalho fica na `develop` sem push, abra a versão **local** (`index.html` do repositório, ou a página específica que mudou), não o site publicado. Ex.: `Start-Process chrome -ArgumentList '--profile-directory="Default"', '"<caminho absoluto do arquivo>"'`.
- Ao usar o Claude in Chrome (extensão) para navegar/pesquisar, também use apenas esse perfil.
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
