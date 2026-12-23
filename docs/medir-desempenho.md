# Medir o desempenho

Duas medições prontas. Servem a qualquer sistema web, em qualquer linguagem. Só precisam do
Node 20 ou mais novo no computador que mede.

## Preparar

Copie [`modelos/desempenho.json`](../modelos/desempenho.json) para a pasta do seu sistema e
troque o endereço e as páginas.

Se o sistema já usa os [componentes React](react.md), o comando já está instalado. Se não:

```bash
npm install -D github:lucasrveni/design-system
```

## Ensaio de carga

Simula várias pessoas usando o sistema ao mesmo tempo. Cada uma segue os passos em ordem e
para um pouco entre eles, como gente de verdade.

```bash
npx ds-desempenho carga
```

O resultado já sai em tabela, para colar no documento do sistema:

| Passo | Pedidos | Metade em até | 95% em até | Erros | Meta |
|---|---|---|---|---|---|
| Lista de pedidos | 1.240 | 84 ms | 210 ms | 0% | 300 ms |

| No arquivo | O que é |
|---|---|
| `pessoas` | Quantas usam ao mesmo tempo. Comece com 10 e vá aumentando |
| `subida` | Em quantos segundos todas entram |
| `duracao` | Quantos segundos medir, depois que todas entraram |
| `pausa` | A menor e a maior espera entre um passo e outro, em segundos |
| `metaMs` | O tempo de resposta. Pode mudar em um passo |
| `metaErros` | Quantos por cento podem falhar |

**Cuidado.** O ensaio deixa o sistema lento para quem está usando. Em endereço que não seja
o do próprio computador, ele só roda com `--autorizado`. Antes, combine o horário com quem
cuida do servidor. E faça só leitura: um passo que grava enche o banco de dados falsos.

## Peso das páginas

Abre cada página em um celular simulado, com 4G comum e sem nada guardado. Mostra quanto ela
baixa e em quanto tempo o conteúdo principal aparece.

```bash
npm install -D playwright && npx playwright install chromium
```

```bash
npx ds-desempenho paginas
```

Passou do limite? Os suspeitos de sempre são foto grande, biblioteca que só uma tela usa e
fonte demais.

## Página que pede login

Coloque o cabeçalho no arquivo e a senha fora dele. O `${...}` vem do ambiente:

```json
"cabecalhos": { "Cookie": "sessao=${SESSAO_DE_TESTE}" }
```

Página que manda para a tela de login conta como erro, para o resultado não enganar.

## Medir sempre

As duas terminam com erro quando algo sai da meta. Coloque a de páginas nos testes
automáticos, depois de subir o sistema. Assim, uma página não engorda sem ninguém ver:

```yaml
- run: npx playwright install --with-deps chromium
- run: npx ds-desempenho paginas
```

O ensaio de carga fica para antes de um pico ou de uma mudança grande.
