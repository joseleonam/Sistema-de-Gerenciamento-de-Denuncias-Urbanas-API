import { apiRequest } from './apiClient';

const OrgaoService = {
  listar() {
    return apiRequest('/orgaos');
  },

  buscarPorId(id) {
    return apiRequest(`/orgaos/${id}`);
  },

  criar(dados) {
    return apiRequest('/orgaos', {
      method: 'POST',
      body: dados,
    });
  },

  atualizar(id, dados) {
    return apiRequest(`/orgaos/${id}`, {
      method: 'PUT',
      body: dados,
    });
  },

  excluir(id) {
    return apiRequest(`/orgaos/${id}`, {
      method: 'DELETE',
    });
  },
};

export default OrgaoService;
