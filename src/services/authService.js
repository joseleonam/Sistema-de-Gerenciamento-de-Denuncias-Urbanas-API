import { apiRequest } from './apiClient';
import OrgaoService from './orgaoService';
import UsuarioService from './usuarioService';

const AuthService = {
  login(tipo, email, senha) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: { tipo, email: email.trim().toLowerCase(), senha },
    });
  },

  register(tipo, dados) {
    const dadosNormalizados = {
      ...dados,
      email: dados.email.trim().toLowerCase(),
    };

    return tipo === 'orgao'
      ? OrgaoService.criar(dadosNormalizados)
      : UsuarioService.criar(dadosNormalizados);
  },
};

export default AuthService;
