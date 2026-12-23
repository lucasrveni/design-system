# Acessibilidade

O mínimo é a WCAG 2.1, nível AA. Na prática, confira estes pontos antes de dizer que a
tela está pronta.

## Para ver

- [ ] Texto com contraste de 4,5:1. Ícone, borda de campo e foco com 3:1.
- [ ] Nenhuma informação só pela cor.
- [ ] Com zoom de 200%, nada some nem se sobrepõe.

## Para usar sem mouse

- [ ] Dá para fazer tudo com Tab, Enter, Espaço e Esc.
- [ ] Sempre se vê onde está o foco.
- [ ] A ordem do Tab segue a ordem da tela.
- [ ] Ao fechar um diálogo, o foco volta para onde estava.

## Para usar com o toque

- [ ] Botões e links de ação com 44 × 44 px ou mais.

## Para ouvir

- [ ] A página declara o idioma: `<html lang="pt-BR">`.
- [ ] Todo campo tem rótulo ligado a ele, e o erro também.
- [ ] Botão só com ícone tem nome.
- [ ] Imagem que informa tem descrição. A que só enfeita tem `alt=""`.
- [ ] Os títulos seguem a ordem: `h1`, `h2`, `h3`.
- [ ] O que muda na tela é anunciado (`role="status"` ou `role="alert"`).

## Como testar

1. **Automático:** rode o [axe](https://github.com/dequelabs/axe-core) nos testes de tela.
   Se ele acusar problema, a mudança não entra.
2. **Na mão:** use a tela só com o teclado. O axe não pega tudo.
3. **Com gente:** peça a duas ou três pessoas que não participaram para usar a tela.
