# Navegação

A pessoa precisa saber onde está, para onde pode ir e como voltar.

## Área pública

- Topo com a marca do sistema e poucas opções.
- Rodapé com o nome da Prefeitura, contato e privacidade.
- Uma tarefa por tela, com a ação principal bem visível.

## Área interna

| Parte | Como é |
|---|---|
| Menu lateral | À esquerda, com o nome de cada página. O item atual fica destacado e leva `aria-current="page"` |
| Barra do topo | Onde estou, à esquerda. Nome da pessoa e Sair, à direita |
| Abaixo de 1024 px | O menu vira gaveta. Fecha com o X, com Esc ou tocando fora |

- Mostre só o que a pessoa pode usar.
- Ordene pelo caminho do trabalho, do primeiro passo ao último.
- Se um registro tem várias páginas, o menu mostra o nome dele e a volta para a lista.

Em React, o `EstruturaInterna` já faz tudo isso. Veja em [React](react.md#receitas).

## Toda página

- Tem um título e um endereço próprio. Dá para recarregar, voltar e mandar o link.
- Filtro, busca e número da página ficam no endereço. Dado pessoal, como CPF, não.
- Começa com um link "Pular para o conteúdo", para quem navega pelo teclado.
