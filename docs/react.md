# Componentes React

Funcionam em qualquer projeto com React 18 ou mais novo: Next.js, Vite ou outro. Não
precisam de Tailwind nem de outra biblioteca.

## Instalar

```bash
npm install github:lucasrveni/design-system
```

Importe os estilos uma vez, no começo do sistema:

```css
@import 'design-system-prefeitura/fontes.css';
@import 'design-system-prefeitura/tokens.css';
@import 'design-system-prefeitura/componentes.css';
```

E use:

```tsx
import { Botao, Campo, Entrada } from 'design-system-prefeitura';

<Campo rotulo="CPF" ajuda="Só os números" erro={erro} obrigatorio>
  <Entrada inputMode="numeric" />
</Campo>
<Botao type="submit" variante="principal">Enviar pedido</Botao>
```

O `Campo` liga sozinho rótulo, ajuda e erro para o leitor de tela.

As classes começam com `ds-`, então não mexem nas telas que você já tem.

## O que existe

| Componente | Para |
|---|---|
| `Botao` | Ações. Tem `variante`, `pequeno` e `carregando` |
| `Campo` com `Entrada`, `Selecao` ou `AreaDeTexto` | Pedir uma informação |
| `Marcacao` | Uma caixa de marcar |
| `Opcoes` | Escolher uma entre poucas opções |
| `ResumoDeErros` | A lista de erros no topo do formulário |
| `Dialogo` | Uma tarefa curta |
| `DialogoDeConfirmacao` | Confirmar algo importante |
| `PainelLateral` | Ver o detalhe sem sair da lista |
| `Aviso` | Um recado que fica na tela |
| `AvisosRapidos` e `useAvisoRapido` | Dizer que deu certo |
| `Selo` | A situação de um registro |
| `Tabela` e `Paginacao` | Listas |
| `Cartao`, `Vazio` e `Carregando` | Organizar a página |
| `Ajuda` | Explicar um termo difícil |
| `SeletorDeTema` e `useTema` | Claro, escuro ou igual ao aparelho |

Quando usar cada um está em [Componentes](componentes.md). O editor de código mostra as
opções de todos, com explicação.

## Receitas

**Confirmar antes de fazer.** O diálogo espera a resposta. Se falhar, mostra o erro e
continua aberto.

```tsx
<DialogoDeConfirmacao
  aberto={aberto}
  aoFechar={() => setAberto(false)}
  titulo="Publicar esta lista?"
  acao="Publicar lista"
  aoConfirmar={() => publicar(lista.id)}
>
  Depois de publicada, qualquer pessoa pode ver.
</DialogoDeConfirmacao>
```

A função em `aoConfirmar` precisa devolver a promessa, e a promessa precisa falhar quando o
servidor recusa. O `fetch` sozinho não falha em erro 400 ou 500: confira o `resposta.ok`.

**Dizer que deu certo.** Coloque `<AvisosRapidos>` em volta do sistema, uma vez. Depois:

```tsx
const avisar = useAvisoRapido();
avisar('Documento enviado');
```

**Link com cara de botão.** Serve para o link de qualquer roteador:

```tsx
<Link href="/pedidos/novo" className={classesDoBotao({ variante: 'principal' })}>Novo pedido</Link>
```

**Campo de outra biblioteca**, como um com máscara:

```tsx
function Cpf(props) {
  return <CampoComMascara {...useLigacoesDoCampo()} {...props} className="ds-entrada" />;
}
```

**Formulário com `ResumoDeErros`.** Dê um `id` a cada `Campo` e coloque `noValidate` no
`<form>`. Sem isso, o navegador mostra os avisos dele no lugar dos seus.

## Navegadores

O diálogo funciona em navegadores desde 2022. Nos de antes de meados de 2024, o cartão de ajuda abre
de um jeito mais simples e fecha só pelos botões.
