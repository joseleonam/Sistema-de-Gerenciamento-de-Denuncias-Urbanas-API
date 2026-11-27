import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BrandHeader,
  colors,
  FormMessage,
  PrimaryButton,
} from '../components/auth/AuthComponents';
import DenunciaCategoryPriorityRow from '../components/denuncias/DenunciaCategoryPriorityRow';
import DenunciaFilterBar from '../components/denuncias/DenunciaFilterBar';
import DenunciaStatusBadge from '../components/denuncias/DenunciaStatusBadge';
import DenunciaService from '../services/denunciaService';
import { formatarData, obterApresentacaoSituacao } from '../utils/denunciaPresentation';
import { filtrarDenuncias } from '../utils/denunciaFilters';
import { obterMensagemErro } from '../utils/errors';

function StatusSummary({ count, label, tone }) {
  return (
    <View style={[styles.summaryCard, styles[`summary_${tone}`]]}>
      <Text style={styles.summaryCount}>{count}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

export default function UsuarioScreen({ navigation, route }) {
  const account = route.params?.account;
  const accountId = account?.id;
  const [denuncias, setDenuncias] = useState([]);
  const [filtro, setFiltro] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const denunciasVisiveis = filtrarDenuncias(denuncias, filtro);

  const loadData = useCallback(async () => {
    try {
      setDenuncias(await DenunciaService.listarPorUsuario(accountId));
      setError('');
    } catch (requestError) {
      setError(
        obterMensagemErro(requestError, 'Não foi possível carregar as denúncias.')
      );
    } finally {
      setIsLoading(false);
    }
  }, [accountId]);

  const statusCounts = denuncias.reduce(
    (counts, report) => {
      const group = obterApresentacaoSituacao(report.status?.situacao).grupo;
      if (group !== 'other') counts[group] += 1;
      return counts;
    },
    { open: 0, progress: 0, done: 0 }
  );

  function refreshData() {
    setIsLoading(true);
    setError('');
    loadData();
  }

  function startNewReport() {
    navigation.navigate('DenunciaForm', { account });
  }

  useEffect(() => {
    return navigation.addListener('focus', loadData);
  }, [loadData, navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        style={styles.flex}
        contentContainerStyle={styles.listContent}
        data={denunciasVisiveis}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator
              color={colors.primary}
              size="large"
              style={styles.loader}
            />
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                {filtro
                  ? 'Nenhuma denúncia corresponde a este filtro'
                  : 'Nenhuma denúncia encontrada'}
              </Text>
              <Text style={styles.emptyDescription}>
                {filtro
                  ? 'Escolha outra categoria, prioridade ou status, ou selecione Todas.'
                  : 'Quando houver registros, eles aparecerão nesta lista.'}
              </Text>
            </View>
          )
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <BrandHeader />
            <View style={styles.welcomeRow}>
              <View style={styles.welcome}>
                <Text style={styles.eyebrow}>ÁREA DO CIDADÃO</Text>
                <Text style={styles.heading}>
                  Olá, {account?.nome || 'usuário'}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.replace('Login')}
                style={styles.logoutButton}
              >
                <Text style={styles.logoutText}>Sair</Text>
              </Pressable>
            </View>

            <Text style={styles.description}>
              Acompanhe as solicitações e ajude a cuidar da cidade.
            </Text>

            <View style={styles.summaryRow}>
              <StatusSummary
                count={statusCounts.open}
                label="Abertas"
                tone="open"
              />
              <StatusSummary
                count={statusCounts.progress}
                label="Andamento"
                tone="progress"
              />
              <StatusSummary
                count={statusCounts.done}
                label="Concluídas"
                tone="done"
              />
            </View>

            <FormMessage>{error}</FormMessage>
            <DenunciaFilterBar
              denuncias={denuncias}
              filtro={filtro}
              onChange={setFiltro}
            />

            <View style={styles.listHeading}>
              <View>
                <Text style={styles.sectionTitle}>Minhas denúncias</Text>
                <Text style={styles.listSubtitle}>
                  {denunciasVisiveis.length} de {denuncias.length} registros
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={refreshData}
                style={styles.refreshButton}
              >
                <Text style={styles.refreshText}>Atualizar</Text>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate('DenunciaDetalhe', {
                denunciaId: item.id,
                account,
              })
            }
            style={styles.reportCard}
          >
            <DenunciaCategoryPriorityRow
              categorias={item.categorias}
              categoria={item.categoria}
              prioridade={item.prioridade}
            />
            <Text style={styles.reportTitle}>{item.titulo}</Text>
            {item.localizacao && (
              <Text style={styles.reportLocation}>
                {[
                  item.localizacao.logradouro,
                  item.localizacao.numero,
                  item.localizacao.bairro,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </Text>
            )}
            <View style={styles.reportFooter}>
              <DenunciaStatusBadge situacao={item.status?.situacao} />
              <Text style={styles.reportMeta}>
                {formatarData(item.created_at)}
              </Text>
            </View>
          </Pressable>
        )}
        onRefresh={refreshData}
        refreshing={isLoading}
      />
      <View style={styles.bottomAction}>
        <PrimaryButton label="Nova denúncia" onPress={startNewReport} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  listContent: {
    alignItems: 'stretch',
    paddingBottom: 16,
    paddingHorizontal: 20,
    width: '100%',
  },
  content: {
    alignSelf: 'center',
    maxWidth: 520,
    width: '100%',
  },
  welcomeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  welcome: {
    flex: 1,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 5,
  },
  heading: {
    color: colors.ink,
    fontSize: 23,
    fontWeight: '800',
  },
  logoutButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  logoutText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  description: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 18,
    marginTop: 6,
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 14,
  },
  listHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 25,
  },
  refreshButton: {
    padding: 8,
  },
  refreshText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  loader: {
    marginVertical: 36,
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 22,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyDescription: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
    textAlign: 'center',
  },
  reportCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 18,
  },
  summaryCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 82,
    paddingHorizontal: 5,
    paddingVertical: 10,
  },
  summary_open: {
    borderTopColor: '#D99A36',
    borderTopWidth: 3,
  },
  summary_progress: {
    borderTopColor: colors.primary,
    borderTopWidth: 3,
  },
  summary_done: {
    borderTopColor: '#5B8E69',
    borderTopWidth: 3,
  },
  summaryCount: {
    color: colors.ink,
    fontSize: 23,
    fontWeight: '800',
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
    textAlign: 'center',
  },
  listSubtitle: {
    color: colors.muted,
    fontSize: 12,
    marginTop: -8,
  },
  bottomAction: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  reportTitle: {
    color: colors.ink,
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
  },
  reportDescription: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 9,
  },
  reportLocation: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  reportFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 13,
  },
  reportMeta: {
    color: colors.muted,
    fontSize: 11,
  },
});
