import { apiRequest } from './apiClient';

const UsuarioService = {
  listar() {
    return apiRequest('/usuarios');
  },

  buscarPorId(id) {
    return apiRequest(`/usuarios/${id}`);
  },

  criar(dados) {
    return apiRequest('/usuarios', {
      method: 'POST',
      body: dados,
    });
  },

  atualizar(id, dados) {
    return apiRequest(`/usuarios/${id}`, {
      method: 'PUT',
      body: dados,
    });
  },

  excluir(id) {
    return apiRequest(`/usuarios/${id}`, {
      method: 'DELETE',
    });
  },
};

export default UsuarioService;
