import { apresentacaoSituacoes } from '../constants/constants';

export function obterApresentacaoSituacao(value) {
  const normalized =
    typeof value === 'string'
      ? value.toLowerCase().replace(/[\s-]+/g, '_')
      : '';

  return apresentacaoSituacoes[normalized] || {
    grupo: 'other',
    rotulo: 'Sem status',
  };
}

export function formatarData(value, { incluirHora = false, vazio = '' } = {}) {
  if (!value) return vazio;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return incluirHora
    ? date.toLocaleString('pt-BR')
    : date.toLocaleDateString('pt-BR');
}
