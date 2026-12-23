# Cores

Use sempre o token, nunca o valor direto. No CSS, o nome leva `--ds-` na frente:
`var(--ds-verde-botao)`.

## Marca

| Token | Valor | Onde usar |
|---|---|---|
| `verde-mato-grosso` | `#00A859` | Marca e destaque. Nunca em texto |
| `verde-botao` | `#008848` | Fundo do botão principal, com texto branco |
| `verde-texto` | `#007E43` | Texto verde e botão principal sob o ponteiro |
| `verde-ativo` | `#006B39` | Item atual do menu, sobre `sucesso-fundo` |
| `azul-institucional` | `#0F3B66` | Links, botão secundário e contorno de foco |
| `amarelo-ouro` | `#F59E0B` | Detalhe de destaque. Nunca em texto |

## Texto, linhas e fundos

| Token | Valor | Onde usar |
|---|---|---|
| `grafite` | `#1E293B` | Texto principal |
| `cinza-escuro` | `#475569` | Texto secundário sobre `cinza-fundo` |
| `cinza-medio` | `#64748B` | Texto secundário sobre branco ou `cinza-claro` |
| `borda-campo` | `#7C8BA1` | Contorno de campo e de botão secundário |
| `borda` | `#E2E8F0` | Linha e contorno de cartão, só enfeite |
| `cinza-fundo` | `#F1F5F9` | Cabeçalho de tabela e linha sob o ponteiro |
| `cinza-claro` | `#F8FAFC` | Fundo da página |
| `branco` | `#FFFFFF` | Cartões, campos e diálogos |

## Situações

Cada situação tem três cores. **Cor** é para faixa e borda. **Fundo** e **Texto** andam
juntos, em selos e avisos.

| Situação | Cor | Fundo | Texto | Quando |
|---|---|---|---|---|
| Sucesso | `#00A859` | `#E8F5E9` | `#007E43` | Deu certo, está em dia |
| Informação | `#0F3B66` | `#E0F2FE` | `#0F3B66` | Em andamento, bom saber |
| Aviso | `#F59E0B` | `#FEF3C7` | `#986207` | Precisa de atenção |
| Grave | `#B4400A` | `#FFEDD5` | `#B4400A` | Pior que aviso, ainda não é erro |
| Erro | `#DC2626` | `#FEE2E2` | `#CA2323` | Falhou, venceu, foi negado |
| Neutro | `#64748B` | `#F1F5F9` | `#475569` | Cancelado, sem dado, não se sabe |

Os tokens seguem o nome sem acento: `informacao-fundo`, `aviso-texto`.

## Regras

- **A cor nunca fala sozinha.** Selo e aviso têm também ícone e texto.
- **"Não sei" é neutro, nunca verde.** Falta de dado não é boa notícia.
- **Verde e vermelho são de situação.** Um valor que caiu não fica vermelho só por ter caído.
- **Combinação nova precisa de contraste:** 4,5:1 em texto, 3:1 em ícone, borda e foco.

## Gráficos

Use `serie-1` a `serie-6`, nesta ordem. Cores vizinhas se distinguem também por quem tem
daltonismo. As que não são vizinhas podem se confundir, por isso todo gráfico leva legenda
e um símbolo por série. Um mesmo dado mantém a mesma cor em todas as telas.

Precisa de mais de seis séries? Agrupe as menores em "Outros".
