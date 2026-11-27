import { apiRequest } from './apiClient';
import StatusService from './statusService';

const DenunciaService = {
  async listar() {
    const reports = await apiRequest('/denuncias');
    if (!Array.isArray(reports)) {
      throw new Error('A API retornou uma lista de denúncias inválida.');
    }

    const reportsMissingStatus = reports.some(
      (report) => !report.status?.situacao && report.status_id != null
    );
    if (!reportsMissingStatus) {
      return reports;
    }

    const statuses = await StatusService.listar();
    if (!Array.isArray(statuses)) {
      throw new Error('A API retornou uma lista de status inválida.');
    }

    const statusById = new Map(
      statuses.map((status) => [Number(status.id), status])
    );

    return reports.map((report) => {
      if (report.status?.situacao || report.status_id == null) {
        return report;
      }

      return {
        ...report,
        status: statusById.get(Number(report.status_id)) || null,
      };
    });
  },

  async listarPorUsuario(usuarioId) {
    const reports = await DenunciaService.listar();
    return reports.filter(
      (report) => Number(report.usuario_id) === Number(usuarioId)
    );
  },

  buscarPorId(id) {
    return apiRequest(`/denuncias/${id}`);
  },

  criar(dados) {
    return apiRequest('/denuncias', {
      method: 'POST',
      body: dados,
    });
  },

  atualizar(id, dados) {
    return apiRequest(`/denuncias/${id}`, {
      method: 'PUT',
      body: dados,
    });
  },

  excluir(id) {
    return apiRequest(`/denuncias/${id}`, {
      method: 'DELETE',
    });
  },

};

export default DenunciaService;
