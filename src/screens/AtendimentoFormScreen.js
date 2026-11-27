import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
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
  FormField,
  FormMessage,
  PrimaryButton,
} from '../components/auth/AuthComponents';
import AtendimentoStatusBadge from '../components/atendimentos/AtendimentoStatusBadge';
import DenunciaService from '../services/denunciaService';
import AtendimentoService from '../services/atendimentoService';
import { situacoes } from '../constants/constants';
import { obterApresentacaoSituacao } from '../utils/denunciaPresentation';
import { obterMensagemErro } from '../utils/errors';

export default function AtendimentoFormScreen({ navigation, route }) {
  const { account, denunciaId, atendimentoId } = route.params || {};
  const isEditing = Boolean(atendimentoId);
  const [responsavelNome, setResponsavelNome] = useState('');
  const [observacao, setObservacao] = useState('');
  const [custoEstimado, setCustoEstimado] = useState('');
  const [atendimento, setAtendimento] = useState(null);
  const [denuncia, setDenuncia] = useState(null);
  const [situacaoSelecionada, setSituacaoSelecionada] = useState('');
  const [concluirAtendimento, setConcluirAtendimento] = useState(false);
  const [isLoadingAttendance, setIsLoadingAttendance] =
    useState(isEditing);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const isOrgao = account?.tipo === 'orgao';
  const situacaoAtual = denuncia?.status?.situacao;
  const situacoesDisponiveis =
    situacaoAtual && !situacoes.includes(situacaoAtual)
      ? [situacaoAtual, ...situacoes]
      : situacoes;

  useEffect(() => {
    if (!isEditing) return undefined;
    let active = true;

    Promise.all([
      AtendimentoService.buscarPorId(atendimentoId),
      DenunciaService.buscarPorId(denunciaId),
    ])
      .then(([record, report]) => {
        if (!active) return;
        if (Number(record.denuncia_id) !== Number(denunciaId)) {
          throw new Error('O atendimento não pertence a esta denúncia.');
        }
        if (!report.status?.id || !report.status?.situacao) {
          throw new Error('Não foi possível carregar o status da denúncia.');
        }
        setAtendimento(record);
        setDenuncia(report);
        setSituacaoSelecionada(report.status.situacao);
        setResponsavelNome(record.responsavel_nome || '');
        setObservacao(record.observacao || '');
        setConcluirAtendimento(false);
        setCustoEstimado(
          record.custo_estimado === null ||
            record.custo_estimado === undefined
            ? ''
            : String(record.custo_estimado)
        );
      })
      .catch((requestError) => {
        if (active) {
          setError(
            obterMensagemErro(
              requestError,
              'Não foi possível carregar o atendimento para edição.'
            )
          );
        }
      })
      .finally(() => {
        if (active) setIsLoadingAttendance(false);
      });

    return () => {
      active = false;
    };
  }, [atendimentoId, denunciaId, isEditing]);

  async function saveAttendance() {
    if (isSaving) return;
    if (!isOrgao) {
      setError('Somente contas de órgão podem alterar atendimentos.');
      return;
    }
    if (
      !Number.isInteger(Number(denunciaId)) ||
      Number(denunciaId) <= 0 ||
      (!isEditing &&
        (!Number.isInteger(Number(account.id)) || Number(account.id) <= 0)) ||
      (isEditing &&
        (!atendimento ||
          !denuncia?.status?.id ||
          !situacaoSelecionada))
    ) {
      setError('Não foi possível identificar o órgão ou a denúncia.');
      return;
    }

    const custoNormalizado = custoEstimado.trim().replace(',', '.');
    const custo = custoNormalizado === '' ? null : Number(custoNormalizado);
    if (custo !== null && (!Number.isFinite(custo) || custo < 0)) {
      setError('Informe um custo estimado válido e não negativo.');
      return;
    }

    setIsSaving(true);
    setError('');
    try {
      const dados = {
        responsavel_nome: responsavelNome.trim() || null,
        observacao: observacao.trim() || null,
        custo_estimado: custo,
      };
      if (isEditing) {
        if (
          concluirAtendimento &&
          (atendimento.data_conclusao === null ||
            atendimento.data_conclusao === undefined)
        ) {
          dados.concluir = true;
        }
        if (
          situacoes.includes(situacaoSelecionada) ||
          situacaoSelecionada !== situacaoAtual
        ) {
          dados.situacao = situacaoSelecionada;
        }
        await AtendimentoService.atualizar(atendimentoId, dados);
      } else {
        await AtendimentoService.criar({
          ...dados,
          denuncia_id: Number(denunciaId),
          orgao_responsavel_id: Number(account.id),
        });
      }
      navigation.goBack();
    } catch (requestError) {
      setError(
        obterMensagemErro(
          requestError,
          'Não foi possível salvar o atendimento.'
        )
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <BrandHeader />
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Text style={styles.backText}>‹ Voltar</Text>
            </Pressable>

            <View style={styles.card}>
              <Text style={styles.eyebrow}>DENÚNCIA #{denunciaId || '—'}</Text>
              <Text style={styles.heading}>
                {isEditing ? 'Editar atendimento' : 'Novo atendimento'}
              </Text>
              <Text style={styles.description}>
                {isEditing
                  ? 'Atualize os dados e o andamento da denúncia.'
                  : 'Registre o início do trabalho do órgão responsável.'}
              </Text>

              {!isOrgao ? (
                <FormMessage>
                  Somente contas de órgão podem alterar atendimentos.
                </FormMessage>
              ) : isLoadingAttendance ? (
                <ActivityIndicator
                  color={colors.primary}
                  size="large"
                  style={styles.loader}
                />
              ) : isEditing && !atendimento ? (
                <FormMessage>
                  {error || 'Não foi possível carregar o atendimento.'}
                </FormMessage>
              ) : (
                <>
                  <View style={styles.orgaoField}>
                    <Text style={styles.fieldLabel}>Órgão responsável</Text>
                    <Text style={styles.orgaoName}>
                      {atendimento?.orgao_responsavel ||
                        account.nome ||
                        'Órgão responsável'}
                    </Text>
                    {isEditing && (
                      <AtendimentoStatusBadge
                        dataConclusao={atendimento.data_conclusao}
                      />
                    )}
                  </View>

                  {isEditing && (
                    <>
                      {(atendimento.data_conclusao === null ||
                        atendimento.data_conclusao === undefined) && (
                        <Pressable
                          accessibilityRole="checkbox"
                          accessibilityState={{
                            checked: concluirAtendimento,
                          }}
                          onPress={() =>
                            setConcluirAtendimento((concluido) => !concluido)
                          }
                          style={styles.concludeOption}
                        >
                          <View
                            style={[
                              styles.checkbox,
                              concluirAtendimento && styles.checkboxSelected,
                            ]}
                          >
                            {concluirAtendimento && (
                              <Text style={styles.checkboxMark}>✓</Text>
                            )}
                          </View>
                          <Text style={styles.concludeLabel}>
                            Concluir atendimento
                          </Text>
                        </Pressable>
                      )}

                      <Text style={styles.fieldLabel}>
                        Status da denúncia
                      </Text>
                      <View style={styles.chipRow}>
                        {situacoesDisponiveis.map((situacao) => {
                          const selecionada =
                            situacaoSelecionada === situacao;
                          return (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityState={{ selected: selecionada }}
                              key={situacao}
                              onPress={() =>
                                setSituacaoSelecionada(situacao)
                              }
                              style={[
                                styles.chip,
                                selecionada && styles.chipSelected,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  selecionada && styles.chipTextSelected,
                                ]}
                              >
                                {obterApresentacaoSituacao(situacao).rotulo}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </>
                  )}

                  <FormField
                    label="Nome do responsável (opcional)"
                    onChangeText={setResponsavelNome}
                    placeholder="Nome do responsável pelo atendimento"
                    value={responsavelNome}
                  />
                  <FormField
                    label="Observação (opcional)"
                    multiline
                    onChangeText={setObservacao}
                    placeholder="Descreva as ações ou informações iniciais"
                    value={observacao}
                  />
                  <FormField
                    keyboardType="decimal-pad"
                    label="Custo estimado (opcional)"
                    onChangeText={setCustoEstimado}
                    placeholder="0,00"
                    value={custoEstimado}
                  />

                  <FormMessage>{error}</FormMessage>
                  <PrimaryButton
                    disabled={isSaving}
                    label={
                      isSaving
                        ? 'Salvando...'
                        : isEditing
                          ? 'Salvar alterações'
                          : 'Criar atendimento'
                    }
                    onPress={saveAttendance}
                  />
                </>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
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
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  heading: {
    color: colors.ink,
    fontSize: 23,
    fontWeight: '800',
  },
  description: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 20,
    marginTop: 6,
  },
  orgaoField: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    marginBottom: 16,
    paddingBottom: 12,
  },
  concludeOption: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
    minHeight: 44,
  },
  checkbox: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 6,
    borderWidth: 1,
    height: 22,
    justifyContent: 'center',
    width: 22,
  },
  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxMark: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '800',
  },
  concludeLabel: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  chip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  chipTextSelected: {
    color: colors.surface,
  },
  fieldLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  orgaoName: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  loader: {
    marginVertical: 24,
  },
});
