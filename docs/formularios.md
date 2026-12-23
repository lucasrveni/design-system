# Formulários

Peça só o que vai usar. Cada campo a menos ajuda.

## Campos

- **Rótulo sempre à vista.** O exemplo dentro do campo some ao digitar e não o substitui.
- **Obrigatório** leva `*`, e o leitor de tela também precisa saber disso.
- **A unidade fica no campo:** "R$", "% ao ano", "meses".
- **Teclado certo no celular:** numérico para CPF, CEP e telefone.
- **Deixe o navegador preencher** nome, e-mail e endereço.
- **A máscara é só visual.** Grave CPF, CNPJ, CEP e telefone sem pontuação.
- **CNPJ é texto, não número.** Desde julho de 2026, os novos podem ter letras.
- **Data** em `dd/mm/aaaa`, digitada ou escolhida no calendário. Prazo sempre com a hora e o
  fuso.
- **Arquivo:** diga os tipos e o tamanho antes de a pessoa escolher. Se recusar, diga qual
  arquivo e por quê. O servidor confere tudo de novo.

## Erros

Mostre o erro junto do campo. Ao tentar enviar, coloque também um resumo no topo, com
link para cada campo. O que a pessoa já digitou nunca se perde.

| Evite | Prefira |
|---|---|
| "Campo inválido" | "O CPF tem 11 números. Faltam 2." |
| "Erro 422" | "Não conseguimos salvar. Confira a data de nascimento." |

## Formulário longo

- Divida em etapas e mostre em qual a pessoa está.
- Deixe revisar tudo antes de enviar.
- Avise antes de sair sem salvar.

## No HTML

O rótulo e o erro ficam ligados ao campo:

```html
<label for="cpf">CPF <span aria-hidden="true">*</span></label>
<input id="cpf" inputmode="numeric" required aria-invalid="true" aria-describedby="cpf-erro" />
<p id="cpf-erro">O CPF tem 11 números. Faltam 2.</p>
```
