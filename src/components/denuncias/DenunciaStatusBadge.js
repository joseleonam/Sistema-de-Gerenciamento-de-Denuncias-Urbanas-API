import { StyleSheet, Text } from 'react-native';
import { colors } from '../auth/AuthComponents';
import { obterApresentacaoSituacao } from '../../utils/denunciaPresentation';

export default function DenunciaStatusBadge({ situacao }) {
  const { grupo, rotulo } = obterApresentacaoSituacao(situacao);

  return (
    <Text style={[styles.badge, styles[`status_${grupo}`]]}>{rotulo}</Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 12,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  status_open: {
    backgroundColor: '#FFF4DF',
    color: '#936117',
  },
  status_progress: {
    backgroundColor: colors.infoSoft,
    color: colors.info,
  },
  status_done: {
    backgroundColor: '#EAF4EC',
    color: '#376746',
  },
  status_other: {
    backgroundColor: '#EFF3F0',
    color: colors.muted,
  },
});
