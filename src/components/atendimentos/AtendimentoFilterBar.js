import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '../auth/AuthComponents';

const filtros = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'concluidos', rotulo: 'Concluídos' },
  { valor: 'nao_concluidos', rotulo: 'Não concluídos' },
];

export default function AtendimentoFilterBar({ filtro, onChange }) {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      horizontal
      showsHorizontalScrollIndicator={false}
    >
      {filtros.map((opcao) => {
        const selecionado = filtro === opcao.valor;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: selecionado }}
            key={opcao.valor}
            onPress={() => onChange(opcao.valor)}
            style={[styles.option, selecionado && styles.optionSelected]}
          >
            <Text
              style={[styles.optionText, selecionado && styles.optionTextSelected]}
            >
              {opcao.rotulo}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    paddingBottom: 16,
    paddingRight: 20,
  },
  option: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 38,
    paddingHorizontal: 13,
  },
  optionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  optionTextSelected: {
    color: colors.surface,
  },
});
