import { colors } from '../auth/AuthComponents';
import { obterApresentacaoSituacao } from '../../utils/denunciaPresentation';
import DenunciaBadge from './DenunciaBadge';

const situacoes = {
  open: { backgroundColor: '#FFF4DF', color: '#936117' },
  progress: { backgroundColor: colors.infoSoft, color: colors.info },
  done: { backgroundColor: '#EAF4EC', color: '#376746' },
  other: { backgroundColor: '#EFF3F0', color: colors.muted },
};

export default function DenunciaStatusBadge({ situacao, large = false }) {
  const { grupo, rotulo } = obterApresentacaoSituacao(situacao);
  const tone = situacoes[grupo] || situacoes.other;

  return (
    <DenunciaBadge {...tone} label={rotulo} large={large} />
  );
}
