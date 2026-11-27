import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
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
import AtendimentoFilterBar from '../components/atendimentos/AtendimentoFilterBar';
import AtendimentoStatusBadge from '../components/atendimentos/AtendimentoStatusBadge';
import DenunciaCategoryBadge from '../components/denuncias/DenunciaCategoryBadge';
import DenunciaPriorityBadge from '../components/denuncias/DenunciaPriorityBadge';
import DenunciaStatusBadge from '../components/denuncias/DenunciaStatusBadge';
import DenunciaService from '../services/denunciaService';
import { formatarData } from '../utils/denunciaPresentation';
import { obterMensagemErro } from '../utils/errors';

function valor(value) {
  if (value === null || value === undefined || value === '') {
    return 'Não informado';
  }
  return String(value);
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{valor(value)}</Text>
    </View>
  );
}

function InfoSection({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function formatarLocalizacao(localizacao) {
  if (!localizacao) return 'Localização não informada';

  const endereco = [localizacao.logradouro, localizacao.numero]
    .filter(Boolean)
    .join(', ');
  const bairro = [localizacao.bairro, localizacao.cidade]
    .filter(Boolean)
    .join(' - ');

  return [endereco, bairro, localizacao.estado].filter(Boolean).join(' · ') ||
    'Localização não informada';
}

export default function DenunciaDetalheScreen({ navigation, route }) {
  const { denunciaId, account } = route.params || {};
  const [denuncia, setDenuncia] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const [showAdditionalDetails, setShowAdditionalDetails] = useState(false);
  const [filtroAtendimento, setFiltroAtendimento] = useState('todos');
  const atendimentos = denuncia?.atendimentos || [];
  const atendimentosVisiveis = atendimentos.filter((item) => {
    if (filtroAtendimento === 'concluidos') {
      return item.data_conclusao !== null && item.data_conclusao !== undefined;
    }
    if (filtroAtendimento === 'nao_concluidos') {
      return item.data_conclusao === null || item.data_conclusao === undefined;
    }
    return true;
  });

  const loadData = useCallback(async () => {
    try {
      const report = await DenunciaService.buscarPorId(denunciaId);
      setDenuncia(report);
      setError('');
    } catch (requestError) {
      setError(
        obterMensagemErro(
          requestError,
          'Não foi possível carregar os detalhes da denúncia.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [denunciaId]);

  useEffect(() => {
    return navigation.addListener('focus', loadData);
  }, [loadData, navigation]);

  function deleteReport() {
    Alert.alert(
      'Excluir denúncia',
      'Esta ação não pode ser desfeita. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            setError('');
            try {
              await DenunciaService.excluir(denunciaId);
              navigation.goBack();
            } catch (requestError) {
              setError(
                obterMensagemErro(
                  requestError,
                  'Não foi possível excluir a denúncia.'
                )
              );
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  }

  const reportHeader = denuncia ? (
    <View style={styles.content}>
      <BrandHeader />
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹ Voltar</Text>
      </Pressable>
      <Text style={styles.eyebrow}>DENÚNCIA #{denuncia.id}</Text>
      <Text style={styles.heading}>{denuncia.titulo}</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tagsRow}
      >
        <DenunciaStatusBadge large situacao={denuncia.status?.situacao} />
        <DenunciaPriorityBadge large prioridade={denuncia.prioridade} />
        {denuncia.categorias?.length ? (
          denuncia.categorias.map((categoria) => (
            <DenunciaCategoryBadge
              key={categoria.id}
              categoria={categoria}
              large
            />
          ))
        ) : (
          <DenunciaCategoryBadge large />
        )}
      </ScrollView>

      <FormMessage>{error}</FormMessage>
      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>LOCALIZAÇÃO</Text>
          <Text style={styles.summaryValue}>
            📍 {formatarLocalizacao(denuncia.localizacao)}
          </Text>
          {!!denuncia.localizacao?.complemento && (
            <Text style={styles.summaryNote}>
              {denuncia.localizacao.complemento}
            </Text>
          )}
        </View>

        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>REGISTRADA EM</Text>
          <Text style={styles.summaryValue}>
            📅 {formatarData(denuncia.created_at, { vazio: 'Não informado' })}
          </Text>
        </View>

        <View>
          <Text style={styles.summaryLabel}>DESCRIÇÃO</Text>
          <Text style={styles.summaryValue}>{valor(denuncia.descricao)}</Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: showAdditionalDetails }}
        onPress={() => setShowAdditionalDetails((visible) => !visible)}
        style={styles.detailsToggle}
      >
        <Text style={styles.detailsToggleText}>
          {showAdditionalDetails
            ? 'Ocultar informações completas'
            : 'Ver todas as informações'}
        </Text>
        <Text style={styles.detailsToggleIcon}>
          {showAdditionalDetails ? '−' : '+'}
        </Text>
      </Pressable>

      {showAdditionalDetails && (
        <View>
          <InfoSection title="Dados da denúncia">
            <InfoRow label="ID" value={denuncia.id} />
            <InfoRow label="Prioridade" value={denuncia.prioridade} />
            <InfoRow label="ID do status" value={denuncia.status?.id} />
            <InfoRow label="Situação" value={denuncia.status?.situacao} />
            <InfoRow
              label="Descrição do status"
              value={denuncia.status?.descricao}
            />
            <InfoRow
              label="Status atualizado em"
              value={formatarData(denuncia.status?.updated_at, {
                incluirHora: true,
                vazio: 'Não informado',
              })}
            />
            <InfoRow
              label="Atualizada em"
              value={formatarData(denuncia.updated_at, {
                incluirHora: true,
                vazio: 'Não informado',
              })}
            />
            <InfoRow label="ID do usuário" value={denuncia.usuario_id} />
            <InfoRow label="ID da localização" value={denuncia.localizacao_id} />
          </InfoSection>

          <InfoSection title="Cidadão">
            <InfoRow label="Nome" value={denuncia.usuario?.nome} />
            <InfoRow label="E-mail" value={denuncia.usuario?.email} />
            <InfoRow label="Telefone" value={denuncia.usuario?.telefone} />
          </InfoSection>

          <InfoSection title="Localização completa">
            <InfoRow label="Logradouro" value={denuncia.localizacao?.logradouro} />
            <InfoRow label="Número" value={denuncia.localizacao?.numero} />
            <InfoRow
              label="Complemento"
              value={denuncia.localizacao?.complemento}
            />
            <InfoRow label="Bairro" value={denuncia.localizacao?.bairro} />
            <InfoRow label="Cidade" value={denuncia.localizacao?.cidade} />
            <InfoRow label="Estado" value={denuncia.localizacao?.estado} />
            <InfoRow label="CEP" value={denuncia.localizacao?.cep} />
            <InfoRow label="Latitude" value={denuncia.localizacao?.latitude} />
            <InfoRow label="Longitude" value={denuncia.localizacao?.longitude} />
          </InfoSection>

          <InfoSection title="Categorias">
            {denuncia.categorias?.length ? (
              denuncia.categorias.map((categoria) => (
                <InfoRow
                  key={categoria.id}
                  label={`Categoria ${categoria.id}`}
                  value={categoria.nome}
                />
              ))
            ) : (
              <InfoRow
                label="Categorias"
                value="Nenhuma categoria selecionada"
              />
            )}
          </InfoSection>
        </View>
      )}

      <View style={styles.attendanceHeading}>
        <View style={styles.attendanceHeadingText}>
          <Text style={styles.sectionTitle}>Histórico de atendimentos</Text>
          <Text style={styles.attendanceSubtitle}>
            {atendimentosVisiveis.length} de {atendimentos.length} registros
          </Text>
        </View>
      </View>
      <AtendimentoFilterBar
        filtro={filtroAtendimento}
        onChange={setFiltroAtendimento}
      />
    </View>
  ) : (
    <View style={styles.content}>
      <BrandHeader />
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹ Voltar</Text>
      </Pressable>
      <FormMessage>{error}</FormMessage>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        style={styles.flex}
        contentContainerStyle={styles.listContent}
        data={atendimentosVisiveis}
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
              <Text style={styles.emptyText}>
                {filtroAtendimento === 'todos'
                  ? 'Nenhum atendimento registrado para esta denúncia.'
                  : 'Nenhum atendimento corresponde a este filtro.'}
              </Text>
            </View>
          )
        }
        ListHeaderComponent={reportHeader}
        ListFooterComponent={
          denuncia && account?.tipo === 'orgao' ? (
            <View style={[styles.content, styles.actions]}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate('AtendimentoForm', {
                    account,
                    denunciaId: denuncia.id,
                  })
                }
                style={styles.newAttendanceButton}
              >
                <Text style={styles.newAttendanceText}>Novo atendimento</Text>
              </Pressable>
            </View>
          ) : denuncia && account?.tipo === 'usuario' ? (
            <View style={[styles.content, styles.actions]}>
              <Pressable
                accessibilityRole="button"
                disabled={isDeleting}
                onPress={() =>
                  navigation.navigate('DenunciaForm', {
                    account,
                    denunciaId: denuncia.id,
                  })
                }
                style={styles.editButton}
              >
                <Text style={styles.editText}>Editar denúncia</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={isDeleting}
                onPress={deleteReport}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteText}>
                  {isDeleting ? 'Excluindo...' : 'Excluir denúncia'}
                </Text>
              </Pressable>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate('AtendimentoDetalhe', {
                account,
                atendimentoId: item.id,
                denunciaId: denuncia.id,
              })
            }
            style={styles.attendanceCard}
          >
            <View style={styles.attendanceCardHeader}>
              <Text style={styles.attendanceTitle}>
                {valor(item.orgao_responsavel)}
              </Text>
              <AtendimentoStatusBadge dataConclusao={item.data_conclusao} />
            </View>
            {!!item.responsavel_nome && (
              <Text style={styles.attendanceResponsible}>
                Resp.: {item.responsavel_nome}
              </Text>
            )}
            <Text style={styles.attendanceDate}>
              📅{' '}
              {formatarData(item.data_inicio, {
                vazio: 'Data não informada',
              })}
            </Text>
            {!!item.observacao && (
              <Text numberOfLines={2} style={styles.attendanceObservation}>
                {item.observacao}
              </Text>
            )}
          </Pressable>
        )}
        onRefresh={() => {
          setIsLoading(true);
          loadData();
        }}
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
    paddingVertical: 20,
    width: '100%',
  },
  content: {
    alignSelf: 'center',
    maxWidth: 520,
    width: '100%',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 16,
    paddingVertical: 8,
  },
  backText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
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
    marginBottom: 15,
  },
  tagsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
    paddingRight: 20,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
    width: '100%',
  },
  summaryItem: {
    marginBottom: 40,
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 15,
  },
  summaryValue: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
  },
  summaryNote: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },
  descriptionText: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 22,
  },
  detailsToggle: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  detailsToggleText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  detailsToggleIcon: {
    color: colors.primary,
    fontSize: 19,
    fontWeight: '600',
  },
  section: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
    width: '100%',
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 10,
  },
  infoRow: {
    borderTopColor: '#EFF2F0',
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  infoLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 3,
  },
  infoValue: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 19,
  },
  attendanceHeading: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
    marginTop: 8,
  },
  attendanceHeadingText: {
    flex: 1,
  },
  attendanceSubtitle: {
    color: colors.muted,
    fontSize: 12,
    marginTop: -4,
  },
  attendanceCard: {
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    maxWidth: 520,
    padding: 16,
    width: '100%',
  },
  attendanceCardHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  attendanceTitle: {
    flex: 1,
    color: colors.ink,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 5,
  },
  attendanceResponsible: {
    color: colors.muted,
    fontSize: 13,
    marginBottom: 8,
  },
  attendanceDate: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 10,
  },
  attendanceObservation: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  actions: {
    marginBottom: 20,
  },
  newAttendanceButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 16,
  },
  newAttendanceText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
  },
  editButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    flex: 1,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  editText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '700',
  },
  deleteButton: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    flex: 1,
    justifyContent: 'center',
    minHeight: 46,
    paddingHorizontal: 12,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '700',
  },
  loader: {
    marginVertical: 30,
  },
  emptyCard: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
    padding: 20,
    maxWidth: 520,
    width: '100%',
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
    textAlign: 'center',
  },
});
