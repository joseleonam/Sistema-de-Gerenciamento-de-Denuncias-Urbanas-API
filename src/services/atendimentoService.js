import { apiRequest } from './apiClient';

const AtendimentoService = {
  listar() {
    return apiRequest('/atendimentos');
  },

  listarPorDenuncia(denunciaId) {
    return apiRequest(`/atendimentos/denuncia/${denunciaId}`);
  },

  buscarPorId(id) {
    return apiRequest(`/atendimentos/${id}`);
  },

  criar(dados) {
    return apiRequest('/atendimentos', {
      method: 'POST',
      body: dados,
    });
  },

  atualizar(id, dados) {
    return apiRequest(`/atendimentos/${id}`, {
      method: 'PUT',
      body: dados,
    });
  },

  excluir(id) {
    return apiRequest(`/atendimentos/${id}`, {
      method: 'DELETE',
    });
  },
};

export default AtendimentoService;
