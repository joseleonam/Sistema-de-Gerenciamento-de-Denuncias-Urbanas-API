import { StyleSheet, View } from 'react-native';
import DenunciaCategoryBadge from './DenunciaCategoryBadge';
import DenunciaPriorityBadge from './DenunciaPriorityBadge';

export default function DenunciaCategoryPriorityRow({
  categorias,
  categoria,
  prioridade,
}) {
  const itens = categorias?.length ? categorias : [categoria];

  return (
    <View style={styles.row}>
      <View style={styles.categories}>
        {itens.map((item, index) => (
          <DenunciaCategoryBadge
            key={item?.id ?? `${item?.nome || item || 'categoria'}-${index}`}
            categoria={item}
          />
        ))}
      </View>
      <DenunciaPriorityBadge prioridade={prioridade} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categories: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
});
