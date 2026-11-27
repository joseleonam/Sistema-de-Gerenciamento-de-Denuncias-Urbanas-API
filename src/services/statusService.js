import { apiRequest } from './apiClient';

const StatusService = {
  listar() {
    return apiRequest('/status');
  },

  buscarPorId(id) {
    return apiRequest(`/status/${id}`);
  },

  criar(dados) {
    return apiRequest('/status', {
      method: 'POST',
      body: dados,
    });
  },

  atualizar(id, dados) {
    return apiRequest(`/status/${id}`, {
      method: 'PUT',
      body: dados,
    });
  },

  excluir(id) {
    return apiRequest(`/status/${id}`, {
      method: 'DELETE',
    });
  },
};

export default StatusService;
