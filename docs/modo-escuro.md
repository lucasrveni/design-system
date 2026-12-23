# Modo escuro

Os tokens têm dois valores, um claro e um escuro. Quem usa só tokens ganha o modo escuro
quase de graça.

## Ligar

O tema é um atributo no HTML:

```html
<html lang="pt-BR" data-tema="auto">
```

| Valor | O que faz |
|---|---|
| Sem o atributo, ou `claro` | Sempre claro |
| `escuro` | Sempre escuro |
| `auto` | Segue a escolha da pessoa no aparelho |

O claro é o padrão de propósito: um sistema que ainda tem cor solta no código não fica com
texto escuro em fundo escuro só porque o aparelho da pessoa está no modo escuro.

Na impressão, sai sempre o claro.

## Deixar a pessoa escolher

Em React, use o `<SeletorDeTema />`. Ele troca o tema e guarda a escolha.

Para a página não piscar clara ao abrir, coloque isto no `<head>`, antes do CSS:

```html
<script>
  try {
    document.documentElement.dataset.tema = localStorage.getItem('ds-tema') || 'auto';
  } catch {}
</script>
```

Sem React, faça um campo de escolha que mude `data-tema` e guarde o valor em `ds-tema`.
No Next.js, coloque também `suppressHydrationWarning` no `<html>`, porque o script muda o
atributo antes de o React chegar.

## Antes de ligar

- [ ] Nenhuma cor solta no código. Procure por `#`, `rgb(` e nomes como `white`
- [ ] Logotipo e imagens aparecem bem no fundo escuro
- [ ] Gráficos leem as cores dos tokens e redesenham quando o tema muda
- [ ] Partes de outras bibliotecas (mapa, calendário) também mudam
- [ ] [Acessibilidade](acessibilidade.md) conferida nos dois temas
