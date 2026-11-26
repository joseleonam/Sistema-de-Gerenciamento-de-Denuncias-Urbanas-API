import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BrandHeader,
  colors,
  FormMessage,
} from '../components/auth/AuthComponents';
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

function atendimentoInfo(atendimento) {
  return [
    { label: 'ID', value: atendimento.id },
    { label: 'Denúncia', value: atendimento.denuncia_id },
    { label: 'Órgão', value: atendimento.orgao_responsavel },
    { label: 'ID do órgão', value: atendimento.orgao_responsavel_id },
    { label: 'Responsável', value: atendimento.responsavel_nome },
    { label: 'Observação', value: atendimento.observacao },
    {
      label: 'Início',
      value: formatarData(atendimento.data_inicio, {
        incluirHora: true,
        vazio: 'Não informado',
      }),
    },
    {
      label: 'Conclusão',
      value: atendimento.data_conclusao
        ? formatarData(atendimento.data_conclusao, { incluirHora: true })
        : 'Não concluído',
    },
    { label: 'Custo estimado', value: atendimento.custo_estimado },
  ];
}

export default function DenunciaDetalheScreen({ navigation, route }) {
  const { denunciaId, account } = route.params || {};
  const [denuncia, setDenuncia] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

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
      <Text style={styles.eyebrow}>DETALHES DA DENÚNCIA</Text>
      <Text style={styles.heading}>{denuncia.titulo}</Text>
      <FormMessage>{error}</FormMessage>

      <InfoSection title="Denúncia">
        <InfoRow label="ID" value={denuncia.id} />
        <InfoRow label="Título" value={denuncia.titulo} />
        <InfoRow label="Descrição" value={denuncia.descricao} />
        <InfoRow label="Prioridade" value={denuncia.prioridade} />
        <InfoRow
          label="Criada em"
          value={formatarData(denuncia.created_at, {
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
      </InfoSection>

      <InfoSection title="Status">
        <InfoRow label="ID do status" value={denuncia.status?.id} />
        <InfoRow label="Situação" value={denuncia.status?.situacao} />
        <InfoRow label="Descrição" value={denuncia.status?.descricao} />
        <InfoRow
          label="Última atualização"
          value={formatarData(denuncia.status?.updated_at, {
            incluirHora: true,
            vazio: 'Não informado',
          })}
        />
      </InfoSection>

      <InfoSection title="Cidadão">
        <InfoRow label="ID do usuário" value={denuncia.usuario_id} />
        <InfoRow label="Nome" value={denuncia.usuario?.nome} />
        <InfoRow label="E-mail" value={denuncia.usuario?.email} />
        <InfoRow label="Telefone" value={denuncia.usuario?.telefone} />
      </InfoSection>

      <InfoSection title="Localização">
        <InfoRow label="ID da localização" value={denuncia.localizacao_id} />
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
          <InfoRow label="Categorias" value="Nenhuma categoria selecionada" />
        )}
      </InfoSection>

      <View style={styles.attendanceHeading}>
        <Text style={styles.sectionTitle}>Atendimentos</Text>
        <Text style={styles.attendanceCount}>
          {denuncia.atendimentos?.length || 0}
        </Text>
      </View>

      {account?.tipo !== 'orgao' && (
        <View style={styles.actions}>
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
      )}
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
        data={denuncia?.atendimentos || []}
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
                Nenhum atendimento registrado para esta denúncia.
              </Text>
            </View>
          )
        }
        ListHeaderComponent={reportHeader}
        renderItem={({ item }) => (
          <View style={styles.attendanceCard}>
            <Text style={styles.attendanceTitle}>
              Atendimento #{item.id}
            </Text>
            {atendimentoInfo(item).map(({ label, value: fieldValue }) => (
              <InfoRow
                key={`${item.id}-${label}`}
                label={label}
                value={fieldValue}
              />
            ))}
          </View>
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
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 6,
  },
  attendanceCount: {
    backgroundColor: colors.infoSoft,
    borderRadius: 12,
    color: colors.info,
    fontSize: 12,
    fontWeight: '800',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 5,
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
  attendanceTitle: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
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
