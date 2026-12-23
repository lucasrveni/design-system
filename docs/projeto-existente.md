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
  --cor-principal: var(--ds-principal);
  --cor-do-texto: var(--ds-texto);
}
```

Aqui a tela muda. Compare antes e depois nas páginas mais usadas.

Se o seu sistema já usa a paleta da Prefeitura, os nomes antigos correspondem a estes:

| Nome antigo | Token |
|---|---|
| `verde-mato-grosso` | `marca` |
| `verde-botao` | `principal` |
| `verde-texto` | `marca-texto` |
| `verde-ativo` | `menu-ativo` |
| `azul-institucional` | `link` |
| `amarelo-ouro` | `destaque` |
| `grafite` | `texto` |
| `cinza-escuro` | `texto-secundario` |
| `cinza-medio` | `texto-apoio` |
| `cinza-fundo` | `fundo-suave` |
| `cinza-claro` | `fundo` |
| `branco` | `superficie` no fundo, `texto-sobre-cor` no texto |

O nome agora diz para que a cor serve, porque no modo escuro o "branco" fica escuro.

## 3. Conserte o que impede alguém de usar

Vem antes da beleza. Comece por contraste, foco visível, rótulo dos campos e uso pelo
teclado. A [lista de acessibilidade](acessibilidade.md) ajuda.

## 4. Meça o desempenho

Preencha o [modelo](../modelos/desempenho.md) com os números de hoje, mesmo ruins. Melhore
primeiro a tela lenta que mais gente usa.

## 5. Ajuste cada tela quando mexer nela

Vai alterar uma tela? Aproveite e deixe no padrão. Tela que ninguém mexe pode esperar.

Os [componentes React](react.md) convivem com os seus. Dá para trocar um botão por vez.

O [modo escuro](modo-escuro.md) é o último passo. Ligue só quando todas as telas usarem os
tokens.

## 6. Anote as exceções

O que ficar diferente vai para o [documento de design](../modelos/design-system.md) do
sistema, com o motivo. Se a mesma exceção aparecer em dois sistemas, talvez a base é que
precise mudar.
