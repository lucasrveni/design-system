# Design system da Prefeitura

A base comum para os sistemas da Prefeitura, novos ou que já existem. Ela reúne duas
coisas: como as telas devem parecer e se comportar, e como manter um sistema rápido.

> **Versão 0.4, em teste.** Já dá para usar, mas nomes e medidas ainda podem mudar até a
> versão 1.0.

## Por onde começar

- **Vou criar um sistema:** [guia do projeto novo](docs/projeto-novo.md)
- **Meu sistema já existe:** [guia do projeto existente](docs/projeto-existente.md)
- **Meu sistema usa React:** [componentes prontos](docs/react.md)
- **Quero ver como fica:** [site com os exemplos](https://lucasrveni.github.io/design-system/)

## O que tem aqui

| Assunto | Para saber |
|---|---|
| [Perfis](docs/perfis.md) | Qual a diferença entre tela pública e tela interna |
| [Cores](docs/cores.md) | Qual cor usar em cada caso |
| [Modo escuro](docs/modo-escuro.md) | Como ligar e o que conferir antes |
| [Texto e espaço](docs/texto-e-espaco.md) | Fontes, tamanhos, espaços, ícones e movimento |
| [Componentes](docs/componentes.md) | Quando usar botão, diálogo, aviso, painel |
| [React](docs/react.md) | Os componentes prontos e como usar |
| [Formulários](docs/formularios.md) | Como pedir informação sem confundir |
| [Tabelas, números e gráficos](docs/tabelas-e-numeros.md) | Como mostrar dados |
| [Navegação](docs/navegacao.md) | Menu, barra do topo e trilha |
| [Linguagem](docs/linguagem.md) | Como escrever na tela |
| [Acessibilidade](docs/acessibilidade.md) | O mínimo para todos conseguirem usar |
| [Desempenho e escala](docs/desempenho.md) | Metas, listas, cache, filas e monitoramento |
| [Medir o desempenho](docs/medir-desempenho.md) | Ensaio de carga e peso das páginas, prontos para usar |
| [Decisões](docs/decisoes.md) | O que foi escolhido e o que falta |

As regras valem para qualquer tecnologia. Os tokens (cores, tamanhos e espaços com nome) e
o estilo dos componentes são CSS comum e funcionam em qualquer site.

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

Prepare uma vez:

```bash
npm install && npm install --prefix testes/react18
```

Mudou um componente? Gere de novo a pasta `dist`, que vai junto no commit:

```bash
npm run gerar
```

Para ver o site de exemplos no seu computador, rode e abra `exemplos/saida/index.html`:

```bash
npm run exemplo
```

Antes de enviar, confira tipos, contraste, documentação, componentes e medições:

```bash
npm run tipos && npm test
```
