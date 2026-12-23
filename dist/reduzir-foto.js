/**
 * Diminui a foto grande antes do envio. A cópia sai sem a localização e os dados do aparelho.
 * Devolve o mesmo arquivo se não for foto, se já for pequena ou se o navegador não a abrir.
 */
export async function reduzirFoto(arquivo, ladoMaior = 2000) {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(arquivo.type))
        return arquivo;
    try {
        const foto = await createImageBitmap(arquivo);
        const escala = ladoMaior / Math.max(foto.width, foto.height);
        if (escala >= 1) {
            foto.close();
            return arquivo;
        }
        const tela = document.createElement('canvas');
        tela.width = Math.round(foto.width * escala);
        tela.height = Math.round(foto.height * escala);
        const desenho = tela.getContext('2d');
        // O JPEG não tem transparência.
        desenho.fillStyle = 'white';
        desenho.fillRect(0, 0, tela.width, tela.height);
        desenho.drawImage(foto, 0, 0, tela.width, tela.height);
        foto.close();
        const reduzida = await new Promise((pronto) => tela.toBlob(pronto, 'image/jpeg', 0.85));
        if (!reduzida || reduzida.size >= arquivo.size)
            return arquivo;
        return new File([reduzida], arquivo.name.replace(/(\.\w+)?$/, '.jpg'), {
            type: 'image/jpeg',
            lastModified: arquivo.lastModified,
        });
    }
    catch {
        return arquivo;
    }
}
