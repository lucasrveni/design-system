# Perfis: público e interno

Quem pede um serviço pelo celular e quem confere uma planilha o dia todo precisam de telas
diferentes. Por isso há dois perfis. Os dois têm as mesmas cores, fontes e ícones.

| | Público | Interno |
|---|---|---|
| Para quem | Cidadão | Equipe da Prefeitura |
| Pensado primeiro para | Celular | Computador |
| Botão e campo | 48 px de altura | 44 px |
| Botão pequeno, dentro de tabela | 44 px | 32 px com mouse, 44 px no toque |
| Texto de tabela | 16 px | 14 px |
| Título da página | 30 px | 24 px |
| Espaço dentro do cartão | 24 px | 16 px |

Nos dois, tudo continua funcionando no celular e no computador.

## Como usar

O perfil é um atributo no HTML. Sem ele, vale o público.

```html
<html lang="pt-BR" data-perfil="interno">
```

Um sistema com portal e área da equipe usa os dois: cada área leva o seu.

```html
<main data-perfil="publico">…</main>
```

Depois é só usar o token. Ele muda de valor sozinho:

```css
.botao {
  min-height: var(--ds-altura-controle);
}
```

**Cuidado com diálogos e menus de outras bibliotecas.** Muitas os desenham no fim da página,
fora da área com o perfil. Nesse caso, repita o atributo no diálogo ou coloque-o no `<html>`.
Os [componentes React](react.md) desta base não têm esse problema.

## Na dúvida

Escolha por quem usa a tela, e não por onde ela está. Uma tela da equipe usada em pé, no
celular, fica melhor no perfil público.
