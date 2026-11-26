export function obterMensagemErro(error, fallback) {
  return error instanceof Error ? error.message : fallback;
}
