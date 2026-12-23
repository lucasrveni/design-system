# Projeto novo

## 1. Traga os tokens

**Com npm:**

```bash
npm install github:lucasrveni/design-system
```

O `package-lock.json` guarda a versão exata que você instalou. Para mudar de versão, instale
de novo.

```css
@import 'design-system-prefeitura/fontes.css';
@import 'design-system-prefeitura/tokens.css';
@import 'design-system-prefeitura/base.css';
```

**Sem npm:** copie a pasta `tokens` para o projeto e anote de qual commit ela veio.

```html
<link rel="stylesheet" href="/tokens/fontes.css" />
<link rel="stylesheet" href="/tokens/tokens.css" />
<link rel="stylesheet" href="/tokens/base.css" />
```

**Com Tailwind 4:** coloque também o `tailwind.css`, por último. Os tokens viram classes,
como `bg-ds-principal` e `min-h-ds-controle`.

```css
@import 'tailwindcss';
@import 'design-system-prefeitura/fontes.css';
@import 'design-system-prefeitura/tokens.css';
@import 'design-system-prefeitura/base.css' layer(base);
@import 'design-system-prefeitura/tailwind.css';
```

Se as fontes não aparecerem, sua ferramenta não copiou os arquivos delas (acontece com o
comando avulso do Tailwind). Copie `tokens/fontes` para junto do CSS final.

## 2. Escolha o perfil e o tema

- Tela para o cidadão ou para a equipe? Veja em [Perfis](perfis.md).
- Vai ter [modo escuro](modo-escuro.md)? Em projeto novo é fácil: já nasce pronto.

Se o projeto usa React, veja também os [componentes](react.md).

## 3. Copie os modelos

Dois documentos curtos, que ficam no repositório do seu sistema:

- [Design](../modelos/design-system.md): selos, termos e exceções
- [Desempenho](../modelos/desempenho.md): volume, metas e medições

## 4. Antes de publicar

- [ ] Nenhuma cor ou tamanho solto no código, só tokens
- [ ] [Lista de acessibilidade](acessibilidade.md) conferida, nos dois temas se houver modo escuro
- [ ] Metas de desempenho medidas
- [ ] Alguém de fora da equipe conseguiu usar
