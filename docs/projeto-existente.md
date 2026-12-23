# Projeto existente

Não precisa refazer o sistema. Vá por etapas, e pare em qualquer uma sem deixar nada
quebrado.

## 1. Traga os tokens

Instale como no [projeto novo](projeto-novo.md#1-traga-os-tokens), mas importe só o
`tokens.css`. Nada muda na tela: ele só cria variáveis, todas com `--ds-` no nome.

Deixe o `base.css` para depois. Ele muda fontes, títulos e links da página inteira.

## 2. Ligue as suas variáveis aos tokens

Se o sistema já tem variáveis de cor, aponte cada uma para o token:

```css
:root {
  --cor-principal: var(--ds-verde-botao);
  --cor-do-texto: var(--ds-grafite);
}
```

Aqui a tela muda. Compare antes e depois nas páginas mais usadas.

## 3. Conserte o que impede alguém de usar

Vem antes da beleza. Comece por contraste, foco visível, rótulo dos campos e uso pelo
teclado. A [lista de acessibilidade](acessibilidade.md) ajuda.

## 4. Meça o desempenho

Preencha o [modelo](../modelos/desempenho.md) com os números de hoje, mesmo ruins. Melhore
primeiro a tela lenta que mais gente usa.

## 5. Ajuste cada tela quando mexer nela

Vai alterar uma tela? Aproveite e deixe no padrão. Tela que ninguém mexe pode esperar.

## 6. Anote as exceções

O que ficar diferente vai para o [documento de design](../modelos/design-system.md) do
sistema, com o motivo. Se a mesma exceção aparecer em dois sistemas, talvez a base é que
precise mudar.
