import { colors } from '../auth/AuthComponents';
import DenunciaBadge from './DenunciaBadge';

const prioridades = {
  baixa: { label: 'Baixa', backgroundColor: '#EAF4EC', color: '#376746' },
  media: { label: 'Média', backgroundColor: '#FFF4DF', color: '#936117' },
  alta: { label: 'Alta', backgroundColor: '#FCE8E6', color: '#9B2C2C' },
  urgente: { label: 'Urgente', backgroundColor: '#F3E8FF', color: '#6B21A8' },
};

export default function DenunciaPriorityBadge({ prioridade, large = false }) {
  const key =
    typeof prioridade === 'string' && prioridade.trim()
      ? prioridade.trim().toLowerCase()
      : 'media';
  const tone = prioridades[key] || {
    label: prioridade || 'Média',
    backgroundColor: '#EFF3F0',
    color: colors.muted,
  };

  return <DenunciaBadge {...tone} large={large} />;
}
