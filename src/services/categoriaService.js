import { apiRequest } from './apiClient';

const CategoriaService = {
  listar() {
    return apiRequest('/categorias');
  },

  buscarPorId(id) {
    return apiRequest(`/categorias/${id}`);
  },

  criar(dados) {
    return apiRequest('/categorias', {
      method: 'POST',
      body: dados,
    });
  },

  atualizar(id, dados) {
    return apiRequest(`/categorias/${id}`, {
      method: 'PUT',
      body: dados,
    });
  },

  excluir(id) {
    return apiRequest(`/categorias/${id}`, {
      method: 'DELETE',
    });
  },
};

export default CategoriaService;
