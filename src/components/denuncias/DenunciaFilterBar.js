import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { prioridades, situacoes } from '../../constants/constants';
import { colors } from '../auth/AuthComponents';
import DenunciaCategoryBadge from './DenunciaCategoryBadge';
import DenunciaPriorityBadge from './DenunciaPriorityBadge';
import DenunciaStatusBadge from './DenunciaStatusBadge';
import { obterCategoriasDenuncias } from '../../utils/denunciaFilters';

function FilterOption({ selected, onPress, children }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.option, selected && styles.optionSelected]}
    >
      {children}
    </Pressable>
  );
}

export default function DenunciaFilterBar({ denuncias, filtro, onChange }) {
  const categorias = obterCategoriasDenuncias(denuncias);

  function selecionarFiltro(nextFilter) {
    const alreadySelected =
      filtro?.tipo === nextFilter?.tipo && filtro?.valor === nextFilter?.valor;
    onChange(alreadySelected ? null : nextFilter);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Filtrar denúncias</Text>
        <FilterOption
          selected={!filtro}
          onPress={() => onChange(null)}
        >
          <Text style={styles.allLabel}>Todas</Text>
        </FilterOption>
      </View>

      <Text style={styles.groupLabel}>Categoria</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.options}
      >
        {categorias.map((categoria) => {
          const nextFilter = {
            tipo: 'categoria',
            valor: categoria.chave,
          };
          const selected =
            filtro?.tipo === nextFilter.tipo &&
            filtro?.valor === nextFilter.valor;

          return (
            <FilterOption
              key={categoria.chave}
              selected={selected}
              onPress={() => selecionarFiltro(nextFilter)}
            >
              <DenunciaCategoryBadge categoria={categoria.nome} />
            </FilterOption>
          );
        })}
        {categorias.length === 0 && (
          <Text style={styles.emptyHint}>Nenhuma categoria nas denúncias</Text>
        )}
      </ScrollView>

      <Text style={styles.groupLabel}>Prioridade</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.options}
      >
        {prioridades.map((prioridade) => {
          const nextFilter = {
            tipo: 'prioridade',
            valor: prioridade.toLowerCase(),
          };
          const selected =
            filtro?.tipo === nextFilter.tipo &&
            filtro?.valor === nextFilter.valor;

          return (
            <FilterOption
              key={prioridade}
              selected={selected}
              onPress={() => selecionarFiltro(nextFilter)}
            >
              <DenunciaPriorityBadge prioridade={prioridade} />
            </FilterOption>
          );
        })}
      </ScrollView>

      <Text style={styles.groupLabel}>Status</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.options}
      >
        {situacoes.map((situacao) => {
          const nextFilter = {
            tipo: 'status',
            valor: situacao.toLowerCase(),
          };
          const selected =
            filtro?.tipo === nextFilter.tipo &&
            filtro?.valor === nextFilter.valor;

          return (
            <FilterOption
              key={situacao}
              selected={selected}
              onPress={() => selecionarFiltro(nextFilter)}
            >
              <DenunciaStatusBadge situacao={situacao} />
            </FilterOption>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    padding: 12,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  groupLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 4,
    textTransform: 'uppercase',
  },
  options: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
    paddingVertical: 2,
  },
  option: {
    borderColor: 'transparent',
    borderRadius: 14,
    borderWidth: 2,
  },
  optionSelected: {
    borderColor: colors.primary,
  },
  allLabel: {
    backgroundColor: colors.infoSoft,
    borderRadius: 12,
    color: colors.info,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  emptyHint: {
    color: colors.muted,
    fontSize: 12,
    paddingVertical: 8,
  },
});
