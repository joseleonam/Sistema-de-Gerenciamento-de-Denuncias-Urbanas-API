import DenunciaBadge from '../denuncias/DenunciaBadge';
import { statusBadgeColors } from '../../constants/statusBadgeColors';

export default function AtendimentoStatusBadge({
  dataConclusao,
  large = false,
}) {
  const concluido = dataConclusao !== null && dataConclusao !== undefined;
  const colors = concluido
    ? statusBadgeColors.resolved
    : statusBadgeColors.open;

  return (
    <DenunciaBadge
      {...colors}
      label={concluido ? 'Concluído' : 'Não concluído'}
      large={large}
    />
  );
}
