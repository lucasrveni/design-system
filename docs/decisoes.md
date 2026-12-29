# Decisões

Esta base nasceu da comparação de três sistemas da Prefeitura. Cores, fontes, espaços,
ícones, diálogos e linguagem já eram iguais e entraram como estavam. Onde havia diferença,
foi preciso escolher.

## O que foi escolhido

| Assunto | Diferença | Escolha | Por quê |
|---|---|---|---|
| Celular ou computador primeiro | Variava com o público | Dois [perfis](perfis.md) | Os dois casos existem |
| Tabela no celular | Cartões ou rolagem | Depende do conteúdo | Cartão não deixa comparar valores |
| Situações | Quatro ou seis cores | Seis | "Grave" e "não sei" precisam de lugar próprio |
| Contorno de foco | 2 ou 3 px | 3 px | É mais fácil de ver |
| Fonte de código | Própria ou a do computador | A do computador | Um arquivo a menos para carregar |
| Linhas por página | Começa em 25 ou em 50 | 25, 50 ou 100 | Cada tela escolhe por onde começar |
| Detalhe de um registro | Painel ou página | Painel para espiar, página para trabalhar | Página tem endereço e aceita formulário longo |
| Metas de desempenho | Duas iguais, uma própria de cálculo | As duas iguais | A outra só serve ao sistema dela |

As medidas de cada perfil partiram das que os sistemas usam, com ajustes para os dois
ficarem claramente diferentes. Elas ainda precisam ser testadas em telas reais.

## O que veio depois

| Assunto | Escolha | Por quê |
|---|---|---|
| Nome das cores | Pelo uso: `texto`, `superficie` | No modo escuro, um "branco" escuro confunde |
| Modo escuro | Só liga se o sistema pedir | Em tela que ainda tem cor solta, o texto pode sumir |
| Dependências dos componentes | Nenhuma, além do React | Menos coisa para atualizar, e entra em qualquer projeto |
| Diálogo e ajuda | Recursos do próprio navegador | Já cuidam do foco e do Esc |
| Calendário do campo de data | O do aparelho | A pessoa já conhece, e funciona no celular |
| Gráficos | Linhas e barras, desenhados aqui | Uma biblioteca de gráficos pesa mais que todo o resto |
| Medição de carga | Um programa próprio, em Node | Não instala nada, e a configuração é um arquivo simples |
| Movimento | Só CSS, até 200 ms | Nada para instalar, e navegador antigo só deixa de animar |
| Pasta `dist` no repositório | Vai junto no commit | Quem instala não precisa gerar nada |

## O que falta

- Testar em um sistema que já existe, antes da versão 1.0
- Testar com leitor de tela de verdade, e no Firefox e no Safari
- Tokens em formato para gerar PDF
