/**
 * Diminui a foto grande antes do envio. A cópia sai sem a localização e os dados do aparelho.
 * Devolve o mesmo arquivo se não for foto, se já for pequena ou se o navegador não a abrir.
 */
export declare function reduzirFoto(arquivo: File, ladoMaior?: number): Promise<File>;
