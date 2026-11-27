import { apiRequest } from './apiClient';

const LocalizacaoService = {
  listar() {
    return apiRequest('/localizacoes');
  },

  buscarPorId(id) {
    return apiRequest(`/localizacoes/${id}`);
  },

  criar(dados) {
    return apiRequest('/localizacoes', {
      method: 'POST',
      body: dados,
    });
  },

  atualizar(id, dados) {
    return apiRequest(`/localizacoes/${id}`, {
      method: 'PUT',
      body: dados,
    });
  },

  excluir(id) {
    return apiRequest(`/localizacoes/${id}`, {
      method: 'DELETE',
    });
  },
};

export default LocalizacaoService;
