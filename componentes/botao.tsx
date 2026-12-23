'use client';

import { forwardRef, type ButtonHTMLAttributes, type MouseEvent } from 'react';

import { classesDoBotao, type AparenciaDoBotao } from './classes-do-botao.js';
import { IconeCarregando } from './icones.js';
import { classes } from './util.js';

export interface PropsBotao extends ButtonHTMLAttributes<HTMLButtonElement>, AparenciaDoBotao {
  /** Mostra que está trabalhando e não aceita outro clique. O foco continua no botão. */
  carregando?: boolean;
}

export const Botao = forwardRef<HTMLButtonElement, PropsBotao>(function Botao(
  { variante, pequeno, carregando = false, className, type = 'button', onClick, children, ...resto },
  ref,
) {
  function aoClicar(evento: MouseEvent<HTMLButtonElement>) {
    if (carregando) evento.preventDefault();
    else onClick?.(evento);
  }

  return (
    <button
      {...resto}
      ref={ref}
      type={type}
      className={classes(classesDoBotao({ variante, pequeno }), className)}
      onClick={aoClicar}
      {...(carregando ? { 'aria-disabled': true, 'aria-busy': true } : {})}
    >
      {carregando ? <IconeCarregando /> : null}
      {children}
    </button>
  );
});
