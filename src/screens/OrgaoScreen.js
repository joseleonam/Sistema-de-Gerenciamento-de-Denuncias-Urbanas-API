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
} from '../components/auth/AuthComponents';
import DenunciaCategoryPriorityRow from '../components/denuncias/DenunciaCategoryPriorityRow';
import DenunciaFilterBar from '../components/denuncias/DenunciaFilterBar';
import DenunciaStatusBadge from '../components/denuncias/DenunciaStatusBadge';
import DenunciaService from '../services/denunciaService';
import { formatarData } from '../utils/denunciaPresentation';
import { filtrarDenuncias } from '../utils/denunciaFilters';
import { obterMensagemErro } from '../utils/errors';

function enderecoFormatado(localizacao) {
  if (!localizacao) return 'Localização não informada';
  return [
    localizacao.logradouro,
    localizacao.numero,
    localizacao.bairro,
    localizacao.cidade,
  ]
    .filter(Boolean)
    .join(', ');
}

export default function OrgaoScreen({ navigation, route }) {
  const account = route.params?.account;
  const [denuncias, setDenuncias] = useState([]);
  const [filtro, setFiltro] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const denunciasVisiveis = filtrarDenuncias(denuncias, filtro);

  const loadData = useCallback(async () => {
    try {
      setDenuncias(await DenunciaService.listar());
      setError('');
    } catch (requestError) {
      setError(
        obterMensagemErro(
          requestError,
          'Não foi possível carregar as denúncias.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    return navigation.addListener('focus', () => {
      loadData();
    });
  }, [loadData, navigation]);

  function refreshData() {
    setIsLoading(true);
    setError('');
    loadData();
  }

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
                  : 'Novas denúncias aparecerão aqui quando forem registradas.'}
              </Text>
            </View>
          )
        }
        ListHeaderComponent={
          <View style={styles.content}>
          <BrandHeader />
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.eyebrow}>ÁREA DO ÓRGÃO</Text>
              <Text style={styles.heading}>
                Olá, {account?.nome || 'responsável'}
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
            Consulte as denúncias registradas e acompanhe os atendimentos.
          </Text>

          <View style={styles.listHeading}>
            <View>
              <Text style={styles.sectionTitle}>Denúncias recebidas</Text>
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

          <FormMessage>{error}</FormMessage>
          <DenunciaFilterBar
            denuncias={denuncias}
            filtro={filtro}
            onChange={setFiltro}
          />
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
            <Text style={styles.location}>
              {enderecoFormatado(item.localizacao)}
            </Text>
            <View style={styles.reportFooter}>
              <DenunciaStatusBadge situacao={item.status?.situacao} />
              <Text style={styles.date}>{formatarData(item.created_at)}</Text>
            </View>
          </Pressable>
        )}
        onRefresh={refreshData}
        refreshing={isLoading}
      />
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
    paddingHorizontal: 20,
    paddingVertical: 24,
    width: '100%',
  },
  content: {
    alignSelf: 'center',
    maxWidth: 520,
    width: '100%',
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerText: {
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
    marginBottom: 14,
    marginTop: 6,
  },
  listHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
    marginTop: 10,
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 19,
    fontWeight: '800',
  },
  listSubtitle: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 3,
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
    alignSelf: 'center',
    maxWidth: 520,
    width: '100%',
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
  location: {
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
  date: {
    color: colors.muted,
    fontSize: 11,
  },
});
