# Componentes

O que usar em cada situação. Vale para qualquer tecnologia. Usa React? Eles já vêm
[prontos](react.md). Não usa? Aproveite o estilo, como em
[`exemplos/perfis.html`](../exemplos/perfis.html). Todos estão no
[site de exemplos](https://lucasrveni.github.io/design-system/), com o código.

## Botões

| Tipo | Para |
|---|---|
| Principal (verde) | A ação da tela. Só um por tela |
| Secundário (branco com contorno) | As outras ações |
| Texto | Ação de pouca importância |
| Perigo (vermelho) | O que não tem volta |

O botão diz o que faz: "Enviar inscrição", nunca "OK". Enquanto trabalha, mostra que está
carregando e não aceita outro clique.

## Mostrar algo sem sair da tela

| Preciso de… | Use |
|---|---|
| Uma tarefa curta, como trocar a senha | Diálogo |
| Confirmar algo importante ou sem volta | Diálogo de confirmação |
| Espiar o detalhe de uma linha da lista | Painel lateral |
| Um formulário longo ou com etapas | Uma página, com endereço próprio |

### Como o diálogo se comporta

- Um por vez. Diálogo não abre outro diálogo.
- O foco entra nele ao abrir e volta ao botão de origem ao fechar.
- Fecha com Esc, com o X e com clique fora. A confirmação não fecha com clique fora.
- Só fecha depois que o servidor responde. Se der erro, o erro aparece ali mesmo.
- No celular, ocupa a tela toda.

### Como escrever uma confirmação

Título em pergunta, a consequência em uma frase e o nome da ação no botão.

| Evite | Prefira |
|---|---|
| "Tem certeza?" · Sim / Não | "Cancelar esta inscrição? A vaga passa para o próximo da lista." · Voltar / Cancelar inscrição |

Se a própria ação é cancelar, o outro botão é "Voltar", para ninguém se confundir.

Não use as caixas do navegador (`alert`, `confirm` e `prompt`). No JavaScript, a regra
`no-alert` do ESLint cuida disso.

## Avisos

| Tipo | Para | Some sozinho? |
|---|---|---|
| Aviso na página | Prazo, pendência, erro | Não |
| Aviso rápido | Confirmar que deu certo: "Documento enviado" | Sim, em 5 segundos |

Erro nunca vai em aviso rápido: a pessoa pode não ver a tempo.

## Selos

Um selo por situação, com cor, ícone e texto, igual em todas as telas e nos documentos.
Cada sistema lista os seus na própria documentação.

## Enquanto não há conteúdo

| Momento | O que mostrar |
|---|---|
| Carregando | O desenho da tela em cinza, no lugar do conteúdo |
| Vazio | O que falta e o botão para começar |
| Erro | O que aconteceu e como resolver |

## Ajuda

Termo difícil leva um botão com o ícone `Info`. Ele abre por clique ou teclado, e diz o que
é e como ler, em até 80 palavras. O que muda a decisão da pessoa fica na tela, sem
precisar clicar.
