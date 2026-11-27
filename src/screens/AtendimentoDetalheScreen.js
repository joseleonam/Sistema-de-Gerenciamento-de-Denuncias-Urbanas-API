import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import AtendimentoStatusBadge from '../components/atendimentos/AtendimentoStatusBadge';
import AtendimentoService from '../services/atendimentoService';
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

export default function AtendimentoDetalheScreen({ navigation, route }) {
  const { account, atendimentoId } = route.params || {};
  const [atendimento, setAtendimento] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  const loadAttendance = useCallback(async () => {
    try {
      setAtendimento(await AtendimentoService.buscarPorId(atendimentoId));
      setError('');
    } catch (requestError) {
      setError(
        obterMensagemErro(
          requestError,
          'Não foi possível carregar os detalhes do atendimento.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [atendimentoId]);

  useEffect(() => navigation.addListener('focus', loadAttendance), [
    loadAttendance,
    navigation,
  ]);

  function editAttendance() {
    navigation.navigate('AtendimentoForm', {
      account,
      denunciaId: atendimento.denuncia_id,
      atendimentoId: atendimento.id,
    });
  }

  function deleteAttendance() {
    Alert.alert(
      'Excluir atendimento',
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
              await AtendimentoService.excluir(atendimento.id);
              navigation.goBack();
            } catch (requestError) {
              setError(
                obterMensagemErro(
                  requestError,
                  'Não foi possível excluir o atendimento.'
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <BrandHeader />
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>‹ Voltar</Text>
          </Pressable>

          {isLoading ? (
            <ActivityIndicator
              color={colors.primary}
              size="large"
              style={styles.loader}
            />
          ) : atendimento ? (
            <>
              <Text style={styles.eyebrow}>ATENDIMENTO #{atendimento.id}</Text>
              <Text style={styles.heading}>Detalhes do atendimento</Text>
              <AtendimentoStatusBadge
                dataConclusao={atendimento.data_conclusao}
                large
              />
              <FormMessage>{error}</FormMessage>

              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>ÓRGÃO RESPONSÁVEL</Text>
                <Text style={styles.summaryValue}>
                  {valor(atendimento.orgao_responsavel)}
                </Text>
                <Text style={styles.summaryLabel}>RESPONSÁVEL</Text>
                <Text style={styles.summaryValue}>
                  {valor(atendimento.responsavel_nome)}
                </Text>
                <Text style={styles.summaryLabel}>OBSERVAÇÃO</Text>
                <Text style={styles.summaryValue}>
                  {valor(atendimento.observacao)}
                </Text>
              </View>

              <InfoSection title="Datas">
                <InfoRow
                  label="Início"
                  value={formatarData(atendimento.data_inicio, {
                    incluirHora: true,
                    vazio: 'Não informado',
                  })}
                />
                <InfoRow
                  label="Conclusão"
                  value={
                    atendimento.data_conclusao
                      ? formatarData(atendimento.data_conclusao, {
                          incluirHora: true,
                        })
                      : 'Não concluído'
                  }
                />
              </InfoSection>

              <InfoSection title="Vínculos e custos">
                <InfoRow label="ID do atendimento" value={atendimento.id} />
                <InfoRow label="ID da denúncia" value={atendimento.denuncia_id} />
                <InfoRow
                  label="ID do órgão responsável"
                  value={atendimento.orgao_responsavel_id}
                />
                <InfoRow
                  label="Custo estimado"
                  value={
                    atendimento.custo_estimado === null ||
                    atendimento.custo_estimado === undefined
                      ? 'Não informado'
                      : `R$ ${Number(atendimento.custo_estimado)
                          .toFixed(2)
                          .replace('.', ',')}`
                  }
                />
              </InfoSection>

              {account?.tipo === 'orgao' && (
                <View style={styles.actions}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={isDeleting}
                    onPress={editAttendance}
                    style={styles.editButton}
                  >
                    <Text style={styles.editText}>Editar atendimento</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={isDeleting}
                    onPress={deleteAttendance}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.deleteText}>
                      {isDeleting ? 'Excluindo...' : 'Excluir atendimento'}
                    </Text>
                  </Pressable>
                </View>
              )}
            </>
          ) : (
            <FormMessage>
              {error || 'Atendimento não encontrado.'}
            </FormMessage>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  content: {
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
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
    padding: 16,
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 5,
    marginTop: 10,
  },
  summaryValue: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  section: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 12,
    padding: 16,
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
  actions: {
    gap: 10,
    marginBottom: 20,
    marginTop: 16,
  },
  editButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 12,
  },
  editText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
  },
  deleteButton: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 12,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '700',
  },
  loader: {
    marginVertical: 40,
  },
});
