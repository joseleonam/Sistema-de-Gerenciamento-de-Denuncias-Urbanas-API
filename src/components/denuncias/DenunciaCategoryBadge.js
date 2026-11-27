import { colors } from '../auth/AuthComponents';
import DenunciaBadge from './DenunciaBadge';

const categorias = {
  'iluminação pública': { backgroundColor: '#FFF4DF', color: '#936117' },
  'buraco na via': { backgroundColor: '#FCE8E6', color: '#9B2C2C' },
  'esgoto a céu aberto': { backgroundColor: '#EDE9FE', color: '#5B3A93' },
  'lixo acumulado': { backgroundColor: '#E4F3E8', color: '#236441' },
  'árvore caída': { backgroundColor: '#E4F2FB', color: '#246286' },
  vandalismo: { backgroundColor: '#FCE4EC', color: '#9B3759' },
  'animais soltos': { backgroundColor: '#E0F2F1', color: '#176B63' },
  outro: { backgroundColor: '#E8EDF2', color: '#475569' },
};

export default function DenunciaCategoryBadge({ categoria, large = false }) {
  const nome = typeof categoria === 'string' ? categoria.trim() : categoria?.nome;
  const tone = categorias[String(nome || '').toLowerCase()] || {
    backgroundColor: '#EFF3F0',
    color: colors.muted,
  };

  return (
    <DenunciaBadge
      {...tone}
      label={nome || 'Sem categoria'}
      large={large}
    />
  );
}
