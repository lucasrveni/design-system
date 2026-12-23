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

## O que falta

- Testar em um sistema que já existe, antes da versão 1.0
- Componentes React, para qualquer projeto que use React, sem exigir Next.js nem Tailwind
- Tokens em formato para gerar PDF
- Modelo de teste de carga
- Limite de peso para as páginas públicas

Modo escuro ficou de fora: nenhum dos três sistemas usa.
