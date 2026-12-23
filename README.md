# Design system da Prefeitura

A base comum para os sistemas da Prefeitura, novos ou que já existem. Ela reúne duas
coisas: como as telas devem parecer e se comportar, e como manter um sistema rápido.

> **Versão 0.1, em revisão.** As regras e os tokens estão aqui. Os componentes React
> vêm depois que esta parte for aprovada.

## Por onde começar

- **Vou criar um sistema:** [guia do projeto novo](docs/projeto-novo.md)
- **Meu sistema já existe:** [guia do projeto existente](docs/projeto-existente.md)
- **Quero ver como fica:** baixe o repositório e abra `exemplos/perfis.html` no navegador

## O que tem aqui

| Assunto | Para saber |
|---|---|
| [Perfis](docs/perfis.md) | Qual a diferença entre tela pública e tela interna |
| [Cores](docs/cores.md) | Qual cor usar em cada caso |
| [Texto e espaço](docs/texto-e-espaco.md) | Fontes, tamanhos, espaços, cantos e ícones |
| [Componentes](docs/componentes.md) | Quando usar botão, diálogo, aviso, painel |
| [Formulários](docs/formularios.md) | Como pedir informação sem confundir |
| [Tabelas, números e gráficos](docs/tabelas-e-numeros.md) | Como mostrar dados |
| [Navegação](docs/navegacao.md) | Menu, barra do topo e trilha |
| [Linguagem](docs/linguagem.md) | Como escrever na tela |
| [Acessibilidade](docs/acessibilidade.md) | O mínimo para todos conseguirem usar |
| [Desempenho e escala](docs/desempenho.md) | Metas, listas, cache, filas e monitoramento |
| [Decisões](docs/decisoes.md) | O que foi escolhido e o que falta |

As regras valem para qualquer tecnologia. Os tokens (cores, tamanhos e espaços com nome)
são CSS comum e funcionam em qualquer site.

## As cinco ideias que guiam o resto

1. **Quem usa entende o que vê.** Texto simples e ajuda por perto.
2. **Todo mundo consegue usar.** Com teclado, leitor de tela, celular ou pouca visão.
3. **Cada decisão visual mora em um lugar só.** Cor e tamanho vêm dos tokens.
4. **Faltar dado é diferente de ser zero.** A tela diz quando não sabe.
5. **Rápido é parte do pronto.** Toda meta de desempenho é medida.

## Mudar a base

Abra um pull request contando o que muda e por quê. Se a mudança só serve a um sistema,
ela fica na documentação daquele sistema. Este repositório é público: não coloque aqui
endereço de servidor, estrutura de banco, senha nem dado de pessoas.

Para conferir contraste, perfis e documentação:

```bash
npm test
```
