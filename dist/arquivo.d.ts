export interface PropsEnvioDeArquivo {
    arquivos: File[];
    aoMudar: (arquivos: File[]) => void;
    varios?: boolean;
    /** Os tipos aceitos, como no HTML: `.pdf,.jpg`. */
    aceita?: string;
    /** Em MB, por arquivo. */
    tamanhoMaximo?: number;
    /** Troca o texto que diz os tipos e o tamanho. */
    instrucao?: string;
    enviando?: boolean;
    /** De 0 a 100, se você souber. */
    progresso?: number;
    disabled?: boolean;
}
/**
 * Escolher ou arrastar arquivos. Vai dentro de um `Campo`. Só escolhe: quem envia é o
 * sistema, e o servidor confere tudo de novo.
 */
export declare function EnvioDeArquivo({ arquivos, aoMudar, varios, aceita, tamanhoMaximo, instrucao, enviando, progresso, disabled, }: PropsEnvioDeArquivo): import("react").JSX.Element;
