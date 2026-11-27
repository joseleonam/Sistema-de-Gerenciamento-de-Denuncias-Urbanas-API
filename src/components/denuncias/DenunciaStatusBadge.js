import { obterApresentacaoSituacao } from '../../utils/denunciaPresentation';
import { statusBadgeColors } from '../../constants/statusBadgeColors';
import DenunciaBadge from './DenunciaBadge';

const coresPorSituacao = {
  aberto: statusBadgeColors.open,
  em_analise: statusBadgeColors.analysis,
  em_andamento: statusBadgeColors.progress,
  resolvido: statusBadgeColors.resolved,
  concluido: statusBadgeColors.resolved,
  concluida: statusBadgeColors.resolved,
  arquivado: statusBadgeColors.archived,
};

export default function DenunciaStatusBadge({ situacao, large = false }) {
  const { rotulo } = obterApresentacaoSituacao(situacao);
  const chave =
    typeof situacao === 'string'
      ? situacao.trim().toLowerCase().replace(/[\s-]+/g, '_')
      : '';
  const tone = coresPorSituacao[chave] || statusBadgeColors.other;

  return <DenunciaBadge {...tone} label={rotulo} large={large} />;
}
