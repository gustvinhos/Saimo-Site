// COPIA de SaimoPlayer/saimo-tema/src (scripts/temas/copiar_pacote.sh). Não editar aqui.
// saimo-tema: leitor, validador e resolvedor dos temas `.saimo`.
// Contrato: SaimoPlayer/docs/temas.md (guia) e docs/temas/ (gerados).

export { lerZip, criarZip, crc32, ErroZip, LIMITES_ZIP } from "./zip.ts";
export { dimensoes, tipoReal, faltandoNaFonte, ACENTOS } from "./midia.ts";
export { resolverCor, contraste, piorContraste, compor, type Cor, type Gradiente } from "./cor.ts";
export { PALETAS, PADRAO, APPS, capacidades, grupos, ehFraco, type AppId, type Contexto, type Capacidades } from "./padrao.ts";
export { resolver, misturar, ehProtegido, frequenciaPisca, type TemaResolvido, type EfeitoFundo, type EfeitoBotao, type MaterialResolvido } from "./resolver.ts";
export { validarSaimo, validarArquivos, TELAS, type Resultado, type Problema } from "./validar.ts";
export { validarEsquema } from "./esquema.ts";
export { GRUPOS_DE_FILEIRA, grupoDaFileira, ordenarFileiras, type Fileiras } from "./fileiras.ts";
export { TEXTOS, ICONES, PROTEGIDOS, ESQUEMA } from "./contrato.gerado.ts";
