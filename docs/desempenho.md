# Desempenho e escala

Na maioria dos sistemas da Prefeitura, o problema não é o volume. São os picos, como o
último dia de um prazo, e o servidor dividido com outros sistemas.

## Metas de partida

| O quê | Meta |
|---|---|
| Listas e telas da equipe | O servidor responde em até 300 ms, em 95% dos pedidos |
| Página pública | Abre em até 2 segundos no 4G |
| Tarefa que passa de alguns segundos | Vai para a fila, e a tela mostra o andamento |

São o ponto de partida. Cada sistema ajusta as suas e anota no
[modelo](../modelos/desempenho.md).

**Meta sem medição é só desejo.** Ao lado de cada uma, escreva como e quando foi medida.
Meça em máquina parecida com a de produção: o computador de quem desenvolve costuma ser
bem mais rápido. As ferramentas estão em [Medir o desempenho](medir-desempenho.md).

## Listas e buscas

- Filtre, ordene e pagine no banco, nunca na tela.
- O servidor limita o tamanho da página, mesmo que peçam mais.
- Lista que só cresce, como histórico, usa "carregar mais", sem contar o total.
- Busque os dados relacionados de uma vez. Uma consulta por linha derruba qualquer tela.
- Crie índices para as buscas e filtros que as telas usam de verdade.

## Cache

- Guarde o que muda pouco e atualize na hora em que muda.
- **Cache fora do ar deixa lento, nunca errado.** Sem ele, o sistema calcula de novo.
- Confira a permissão antes de ler o cache.
- O que é de uma pessoa não vai para cache compartilhado.

## Tarefas demoradas

- Importação grande, planilha pesada e envio em massa vão para a fila.
- A pessoa continua trabalhando e é avisada quando termina.
- Falha passageira tenta de novo, com espera cada vez maior e um limite de tentativas.
- Repetir a tarefa não pode duplicar o resultado.
- Arquivo gerado com dado pessoal tem prazo para ser apagado.

## Páginas e arquivos

- Cada página carrega só o que usa. O limite de partida é 500 KB na primeira visita.
- Foto de celular é reduzida antes do envio, para uns 2.000 px no lado maior. Em
  JavaScript, use `reduzirFoto`.
- Listas mostram miniaturas.

## Servidor dividido

- Some as conexões com o banco de todas as cópias do sistema e defina um teto.
- Combine o horário das rotinas da madrugada com os outros sistemas e com o backup.
- Limite tentativas de login e consultas públicas.
- Toda chamada a outro sistema tem tempo máximo de espera.

## Acompanhar

O mínimo para saber que algo vai mal antes que alguém ligue:

- [ ] Tempo de resposta e erros de cada rota
- [ ] Consultas lentas do banco
- [ ] Tamanho das filas e última vez que cada rotina deu certo
- [ ] Um endereço que diz se o sistema está de pé, e outro para cada dependência
- [ ] Um alerta que chega a alguém
- [ ] Registros sem dado pessoal

Se o armazenamento de arquivos cair, o login deve continuar. Por isso cada dependência tem
a sua verificação.

## Antes de um pico

Faça um [ensaio](medir-desempenho.md#ensaio-de-carga) com a quantidade de gente esperada e um
pouco mais. Anote o resultado no documento do sistema.
