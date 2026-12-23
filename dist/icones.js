import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Desenhos do Lucide (https://lucide.dev). Licença em licencas/lucide.txt.
function icone(desenho) {
    return function Icone() {
        return (_jsx("svg", { className: "ds-icone", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: desenho }));
    };
}
const circulo = _jsx("circle", { cx: "12", cy: "12", r: "10" });
export const IconeCerto = icone(_jsxs(_Fragment, { children: [circulo, _jsx("path", { d: "m16 9-5.5 5.5L8 12" })] }));
export const IconeRelogio = icone(_jsxs(_Fragment, { children: [circulo, _jsx("path", { d: "M12 6v6l4 2" })] }));
export const IconeInfo = icone(_jsxs(_Fragment, { children: [circulo, _jsx("path", { d: "M12 16v-4M12 8h.01" })] }));
export const IconeErro = icone(_jsxs(_Fragment, { children: [circulo, _jsx("path", { d: "m15 9-6 6M9 9l6 6" })] }));
export const IconeNeutro = icone(_jsxs(_Fragment, { children: [circulo, _jsx("path", { d: "M8 12h8" })] }));
export const IconeAviso = icone(_jsx("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01" }));
export const IconeGrave = icone(_jsx("path", { d: "M12 16h.01M12 8v4M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z" }));
export const IconeFechar = icone(_jsx("path", { d: "M18 6 6 18M6 6l12 12" }));
export const IconeAnterior = icone(_jsx("path", { d: "m15 18-6-6 6-6" }));
export const IconeProxima = icone(_jsx("path", { d: "m9 18 6-6-6-6" }));
export const IconeCarregando = icone(_jsx("path", { d: "M21 12a9 9 0 1 1-6.219-8.56" }));
export const IconePasta = icone(_jsx("path", { d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" }));
export const IconeMenu = icone(_jsx("path", { d: "M4 5h16M4 12h16M4 19h16" }));
export const IconeCalendario = icone(_jsxs(_Fragment, { children: [_jsx("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2" }), _jsx("path", { d: "M8 2v3M16 2v3M3 9h18" })] }));
export const IconeEnviar = icone(_jsx("path", { d: "M12 3v12M17 8l-5-5-5 5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }));
export const IconeArquivo = icone(_jsx("path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2zM14 2v5a1 1 0 0 0 1 1h5M10 9H8M16 13H8M16 17H8" }));
