import { tiposConta } from '../constants/constants';

export function normalizarTipoConta(value) {
  return value === tiposConta.ORGAO ? tiposConta.ORGAO : tiposConta.USUARIO;
}

export function emailValido(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
