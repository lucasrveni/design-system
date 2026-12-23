# Cores

Use sempre o token, nunca o valor direto. O nome diz para que a cor serve, e o valor muda
sozinho no [modo escuro](modo-escuro.md). No CSS, leva `--ds-` na frente:
`var(--ds-principal)`.

## Fundos e texto

| Token | Claro | Escuro | Onde usar |
|---|---|---|---|
| `fundo` | `#F8FAFC` | `#0F172A` | Fundo da página |
| `superficie` | `#FFFFFF` | `#1E293B` | Cartões, campos e diálogos |
| `fundo-suave` | `#F1F5F9` | `#2A384D` | Cabeçalho de tabela e linha sob o ponteiro |
| `texto` | `#1E293B` | `#F1F5F9` | Texto principal |
| `texto-secundario` | `#475569` | `#CBD5E1` | Texto secundário, sobre qualquer fundo |
| `texto-apoio` | `#64748B` | `#A3B1C4` | Notas, sobre `fundo` ou `superficie` |
| `link` | `#0F3B66` | `#93C5FD` | Links, botão secundário e contorno de foco |
| `borda-campo` | `#7C8BA1` | `#8B9BB1` | Contorno de campo e de botão secundário |
| `borda` | `#E2E8F0` | `#3D4C63` | Linha e contorno de cartão, só enfeite |

## Marca e ações

| Token | Claro | Escuro | Onde usar |
|---|---|---|---|
| `principal` | `#008848` | `#008848` | Fundo do botão principal |
| `principal-ponteiro` | `#007E43` | `#007E43` | O mesmo botão sob o ponteiro |
| `perigo` | `#CA2323` | `#CA2323` | Fundo do botão de ação sem volta |
| `perigo-ponteiro` | `#A81C1C` | `#A81C1C` | O mesmo botão sob o ponteiro |
| `texto-sobre-cor` | `#FFFFFF` | `#FFFFFF` | Texto sobre `principal` e `perigo` |
| `marca` | `#00A859` | `#00A859` | Marca e destaque. Nunca em texto |
| `marca-texto` | `#007E43` | `#4ADE97` | Texto verde |
| `menu-ativo` | `#006B39` | `#A7F3D0` | Item atual do menu, sobre `sucesso-fundo` |
| `destaque` | `#F59E0B` | `#F59E0B` | Detalhe de destaque. Nunca em texto |

## Situações

| Situação | Quando |
|---|---|
| Sucesso | Deu certo, está em dia |
| Informação | Em andamento, bom saber |
| Aviso | Precisa de atenção |
| Grave | Pior que aviso, ainda não é erro |
| Erro | Falhou, venceu, foi negado |
| Neutro | Cancelado, sem dado, não se sabe |

Cada uma tem três cores. **Cor** é para faixa e borda. **Fundo** e **Texto** andam juntos,
em selos e avisos. Os tokens seguem o nome sem acento: `informacao-fundo`, `aviso-texto`.

| Situação | Tema | Cor | Fundo | Texto |
|---|---|---|---|---|
| Sucesso | Claro | `#00A859` | `#E8F5E9` | `#007E43` |
| Sucesso | Escuro | `#22C37A` | `#12372A` | `#7EE2B0` |
| Informação | Claro | `#0F3B66` | `#E0F2FE` | `#0F3B66` |
| Informação | Escuro | `#93C5FD` | `#17365A` | `#B3D9FF` |
| Aviso | Claro | `#F59E0B` | `#FEF3C7` | `#986207` |
| Aviso | Escuro | `#F59E0B` | `#42310F` | `#FCD34D` |
| Grave | Claro | `#B4400A` | `#FFEDD5` | `#B4400A` |
| Grave | Escuro | `#F97316` | `#4A2412` | `#FDBA74` |
| Erro | Claro | `#DC2626` | `#FEE2E2` | `#CA2323` |
| Erro | Escuro | `#F87171` | `#4C1D1F` | `#FCA5A5` |
| Neutro | Claro | `#64748B` | `#F1F5F9` | `#475569` |
| Neutro | Escuro | `#94A3B8` | `#334155` | `#CBD5E1` |

## Regras

- **A cor nunca fala sozinha.** Selo e aviso têm também ícone e texto.
- **"Não sei" é neutro, nunca verde.** Falta de dado não é boa notícia.
- **Verde e vermelho são de situação.** Um valor que caiu não fica vermelho só por ter caído.
- **Combinação nova precisa de contraste,** nos dois temas: 4,5:1 em texto, 3:1 em ícone,
  borda e foco.

## Gráficos

Use `serie-1` a `serie-6`, nesta ordem. Cores vizinhas se distinguem também por quem tem
daltonismo. As que não são vizinhas podem se confundir, por isso todo gráfico leva legenda
e um símbolo por série. Um mesmo dado mantém a mesma cor em todas as telas.

| Token | Claro | Escuro | Onde usar |
|---|---|---|---|
| `serie-1` | `#1F6FB5` | `#5FA8E8` | 1ª série |
| `serie-2` | `#C2256B` | `#EE5FA0` | 2ª série |
| `serie-3` | `#C77700` | `#D9A526` | 3ª série |
| `serie-4` | `#0E9AA7` | `#2EC4D1` | 4ª série |
| `serie-5` | `#7C3AED` | `#A97DFF` | 5ª série |
| `serie-6` | `#2E9E3A` | `#62CF6C` | 6ª série |

Precisa de mais de seis séries? Agrupe as menores em "Outros".
