# Texto e espaço

## Fontes

| Uso | Fonte | Token |
|---|---|---|
| Títulos | Montserrat, pesos 600 e 700 | `--ds-fonte-titulo` |
| Texto, campos e tabelas | Inter, pesos 400, 500 e 600 | `--ds-fonte-texto` |
| Código, protocolo, placa | A de largura fixa do computador | `--ds-fonte-codigo` |

As fontes vêm neste repositório. Sirva do próprio sistema, sem buscar em site de terceiros:
funciona em rede fechada e não expõe quem acessa.

## Tamanhos

12, 14, **16**, 18, 20, 24, 30 e 36 px. O normal é 16.

- 12 px só em nota de apoio.
- Campo de formulário nunca abaixo de 16 px. Menos que isso, o celular amplia a tela ao tocar.
- Número em coluna usa `font-variant-numeric: tabular-nums`, para os dígitos se alinharem.

## Espaços

4, 8, 12, 16, 24, 32, 48 e 64 px. Se precisar de um valor fora da lista, provavelmente dá
para usar o vizinho.

Entre blocos e seções, prefira `--ds-espaco-blocos` e `--ds-espaco-secoes`, que mudam com
o [perfil](perfis.md).

## Cantos, sombras e camadas

| O quê | Valor |
|---|---|
| Canto de campo e botão | 6 px |
| Canto de cartão e diálogo | 12 px |
| Selo | Totalmente arredondado |
| Sombras | Três: cartão, menu e diálogo |
| Camadas, de baixo para cima | Cabeçalho, diálogo, menu e ajuda, aviso rápido |

## Larguras de tela

Celular é o padrão. Depois: 640, 768, 1024 e 1280 px.

## Ícones

[Lucide](https://lucide.dev), traço de 2 px, em 16, 20 ou 24 px. Cada ícone tem um
significado só no sistema inteiro. Botão só com ícone precisa de nome para o leitor de tela.

## Movimento

O movimento explica o que mudou: de onde a janela veio, o que acabou de aparecer. Nunca
enfeita nem faz esperar.

| Token | Valor | Para |
|---|---|---|
| `--ds-duracao-rapida` | 120 ms | Mudar de cor, e sair da tela |
| `--ds-duracao` | 200 ms | Entrar na tela |
| `--ds-curva` | Começa rápido e freia | Tudo que muda de lugar |

Os [componentes](react.md) já fazem isso. No que é seu:

- Use os tokens. Quem pediu menos movimento no aparelho recebe duração zero, sem você fazer
  nada.
- Anime só `opacity`, `translate` e cor. Mudar altura ou largura engasga em celular simples.
- Conteúdo que terminou de carregar entra com a classe `ds-aparecer`.
- **Gráfico não anima.** Enquanto a barra cresce, ela mostra um valor errado.
- Nada pisca nem se mexe sem parar, fora o sinal de que está carregando.

O sistema recarrega a cada página? Este trecho de CSS suaviza a troca. Navegador antigo
ignora:

```css
@media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }
}
```
