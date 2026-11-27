import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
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
import { prioridades, prioridadePadrao } from '../constants/constants';
import CategoriaService from '../services/categoriaService';
import DenunciaService from '../services/denunciaService';
import { obterMensagemErro } from '../utils/errors';

const localizacaoInicial = {
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  estado: '',
  cep: '',
  latitude: null,
  longitude: null,
};

export default function DenunciaFormScreen({ navigation, route }) {
  const { account, denunciaId } = route.params || {};
  const [categorias, setCategorias] = useState([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [isReportLoading, setIsReportLoading] = useState(Boolean(denunciaId));
  const [isSaving, setIsSaving] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [categoriasAberta, setCategoriasAberta] = useState(false);
  const [editing, setEditing] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [prioridade, setPrioridade] = useState(prioridadePadrao);
  const [localizacao, setLocalizacao] = useState(localizacaoInicial);
  const [categoriaIds, setCategoriaIds] = useState([]);
  const [error, setError] = useState('');

  const categoriasSelecionadas = categorias
    .filter((categoria) => categoriaIds.includes(categoria.id))
    .map((categoria) => categoria.nome);

  useEffect(() => {
    let active = true;
    const errors = [];

    const categoriesRequest = CategoriaService.listar()
      .then((availableCategories) => {
        if (active) {
          setCategorias(
            availableCategories.filter((categoria) => categoria.ativa === 1)
          );
        }
      })
      .catch((requestError) => {
        if (active) {
          errors.push(
            obterMensagemErro(
              requestError,
              'Não foi possível carregar as categorias.'
            )
          );
        }
      })
      .finally(() => {
        if (active) setIsCategoriesLoading(false);
      });

    const reportRequest = denunciaId
      ? DenunciaService.buscarPorId(denunciaId)
          .then((report) => {
            if (!active) return;
            setEditing(report);
            setTitulo(report.titulo || '');
            setDescricao(report.descricao || '');
            setPrioridade(report.prioridade || prioridadePadrao);
            setLocalizacao({
              ...localizacaoInicial,
              ...report.localizacao,
              numero: report.localizacao?.numero || '',
            });
            setCategoriaIds(
              (report.categorias || []).map((categoria) => categoria.id)
            );
          })
          .catch((requestError) => {
            if (active) {
              errors.push(
                obterMensagemErro(
                  requestError,
                  'Não foi possível abrir a denúncia.'
                )
              );
            }
          })
          .finally(() => {
            if (active) setIsReportLoading(false);
          })
      : Promise.resolve();

    Promise.all([categoriesRequest, reportRequest]).then(() => {
      if (active) setError(errors.join('\n'));
    });

    return () => {
      active = false;
    };
  }, [denunciaId]);

  function atualizarLocalizacao(campo, valor) {
    setLocalizacao((atual) => ({ ...atual, [campo]: valor }));
  }

  function toggleCategory(id) {
    setCategoriaIds((selected) =>
      selected.includes(id)
        ? selected.filter((categoryId) => categoryId !== id)
        : [...selected, id]
    );
  }

  async function useCurrentLocation() {
    if (isLocating || isSaving) return;

    setIsLocating(true);
    setError('');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        throw new Error(
          'Permissão de localização negada. Você ainda pode preencher o endereço manualmente.'
        );
      }

      const position = await Location.getCurrentPositionAsync({});
      setLocalizacao((current) => ({
        ...current,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      }));
    } catch (requestError) {
      setError(
        obterMensagemErro(
          requestError,
          'Não foi possível obter sua localização.'
        )
      );
    } finally {
      setIsLocating(false);
    }
  }

  async function saveReport() {
    if (isSaving) return;
    if (isReportLoading) {
      setError('Aguarde o carregamento da denúncia.');
      return;
    }
    if (denunciaId && !editing) {
      setError('Não foi possível carregar a denúncia para edição.');
      return;
    }
    if (titulo.trim().length < 5) {
      setError('O título deve possuir pelo menos 5 caracteres.');
      return;
    }
    if (descricao.trim().length < 10) {
      setError('A descrição deve possuir pelo menos 10 caracteres.');
      return;
    }
    if (categoriaIds.length === 0) {
      setError('Selecione pelo menos uma categoria para a denúncia.');
      return;
    }
    if (
      !localizacao.logradouro.trim() ||
      !localizacao.bairro.trim() ||
      !localizacao.cidade.trim() ||
      !localizacao.estado.trim()
    ) {
      setError('Preencha logradouro, bairro, cidade e estado.');
      return;
    }
    if (!denunciaId && !account?.id) {
      setError('Não foi possível identificar a conta conectada.');
      return;
    }

    setIsSaving(true);
    setError('');
    const body = {
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      prioridade,
      localizacao: {
        ...localizacao,
        logradouro: localizacao.logradouro.trim(),
        bairro: localizacao.bairro.trim(),
        cidade: localizacao.cidade.trim(),
        estado: localizacao.estado.trim().toUpperCase(),
        numero: localizacao.numero.trim() || null,
        complemento: localizacao.complemento.trim() || null,
        cep: localizacao.cep.trim() || null,
      },
      categoria_ids: categoriaIds,
    };

    try {
      if (denunciaId) {
        await DenunciaService.atualizar(denunciaId, body);
      } else {
        await DenunciaService.criar({
          ...body,
          usuario_id: account.id,
        });
      }
      navigation.goBack();
    } catch (requestError) {
      setError(
        obterMensagemErro(requestError, 'Não foi possível salvar a denúncia.')
      );
    } finally {
      setIsSaving(false);
    }
  }

  const categoryButtonDisabled =
    isCategoriesLoading || isSaving || categorias.length === 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <BrandHeader />
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>‹ Voltar</Text>
          </Pressable>

          <Text style={styles.eyebrow}>ÁREA DO CIDADÃO</Text>
          <Text style={styles.heading}>
            {denunciaId ? 'Editar denúncia' : 'Registrar denúncia'}
          </Text>

          <View style={styles.formCard}>
            <FormField
              label="Título"
              onChangeText={setTitulo}
              placeholder="Ex.: Buraco na via"
              value={titulo}
            />
            <FormField
              label="Descrição"
              multiline
              onChangeText={setDescricao}
              placeholder="Descreva o problema"
              value={descricao}
            />

            <Text style={styles.fieldLabel}>Categorias *</Text>
            <Text style={styles.categoryHint}>
              Selecione uma ou mais categorias.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                disabled: categoryButtonDisabled,
                expanded: categoriasAberta,
              }}
              disabled={categoryButtonDisabled}
              onPress={() => setCategoriasAberta((aberta) => !aberta)}
              style={styles.categorySelector}
            >
              <Text
                numberOfLines={2}
                style={[
                  styles.categorySelectorText,
                  categoriasSelecionadas.length === 0 &&
                    styles.categoryPlaceholder,
                ]}
              >
                {categoriasSelecionadas.length > 0
                  ? categoriasSelecionadas.join(', ')
                  : isCategoriesLoading
                    ? 'Carregando categorias...'
                    : 'Escolha as categorias'}
              </Text>
              <Text style={styles.categorySelectorArrow}>
                {categoriasAberta ? '^' : 'v'}
              </Text>
            </Pressable>

            {categoriasAberta && (
              <View style={styles.categoryOptions}>
                {categorias.map((categoria, index) => {
                  const selected = categoriaIds.includes(categoria.id);
                  return (
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: selected }}
                      key={categoria.id}
                      onPress={() => toggleCategory(categoria.id)}
                      style={[
                        styles.categoryOption,
                        index > 0 && styles.categoryOptionBorder,
                      ]}
                    >
                      <View
                        style={[
                          styles.categoryCheckbox,
                          selected && styles.categoryCheckboxSelected,
                        ]}
                      >
                        {selected && (
                          <Text style={styles.categoryCheckboxMark}>✓</Text>
                        )}
                      </View>
                      <Text style={styles.categoryOptionText}>
                        {categoria.nome}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {categorias.length === 0 && !isCategoriesLoading && (
              <FormMessage>
                Não há categorias disponíveis. Tente novamente mais tarde.
              </FormMessage>
            )}

            <Text style={styles.fieldLabel}>Prioridade</Text>
            <View style={styles.chipRow}>
              {prioridades.map((item) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: prioridade === item }}
                  key={item}
                  onPress={() => setPrioridade(item)}
                  style={[
                    styles.chip,
                    prioridade === item && styles.chipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      prioridade === item && styles.chipTextSelected,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Localização</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isLocating || isSaving }}
              disabled={isLocating || isSaving}
              onPress={useCurrentLocation}
              style={[
                styles.locationButton,
                (isLocating || isSaving) && styles.locationButtonDisabled,
              ]}
            >
              {isLocating ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <Text style={styles.locationButtonText}>
                  Usar minha localização atual
                </Text>
              )}
            </Pressable>
            {Number.isFinite(localizacao.latitude) &&
              Number.isFinite(localizacao.longitude) && (
                <Text style={styles.coordinates}>
                  Coordenadas: {localizacao.latitude.toFixed(6)},{' '}
                  {localizacao.longitude.toFixed(6)}
                </Text>
              )}
            <FormField
              label="Logradouro"
              onChangeText={(value) =>
                atualizarLocalizacao('logradouro', value)
              }
              placeholder="Rua ou avenida"
              value={localizacao.logradouro}
            />
            <FormField
              label="Número (opcional)"
              onChangeText={(value) => atualizarLocalizacao('numero', value)}
              placeholder="Número"
              value={localizacao.numero}
            />
            <FormField
              label="Complemento (opcional)"
              onChangeText={(value) =>
                atualizarLocalizacao('complemento', value)
              }
              placeholder="Apartamento, bloco ou referência"
              value={localizacao.complemento}
            />
            <FormField
              label="Bairro"
              onChangeText={(value) => atualizarLocalizacao('bairro', value)}
              placeholder="Bairro"
              value={localizacao.bairro}
            />
            <FormField
              label="CEP (opcional)"
              maxLength={9}
              onChangeText={(value) => atualizarLocalizacao('cep', value)}
              placeholder="00000-000"
              value={localizacao.cep}
            />
            <FormField
              label="Cidade"
              onChangeText={(value) => atualizarLocalizacao('cidade', value)}
              placeholder="Cidade"
              value={localizacao.cidade}
            />
            <FormField
              autoCapitalize="characters"
              label="Estado (UF)"
              maxLength={2}
              onChangeText={(value) => atualizarLocalizacao('estado', value)}
              placeholder="CE"
              value={localizacao.estado}
            />

            <FormMessage>{error}</FormMessage>
            <PrimaryButton
              disabled={isSaving || isReportLoading || Boolean(denunciaId && !editing)}
              label={
                isSaving
                  ? 'Salvando...'
                  : isReportLoading
                    ? 'Carregando denúncia...'
                    : 'Salvar denúncia'
              }
              onPress={saveReport}
            />
            <Pressable
              accessibilityRole="button"
              disabled={isSaving}
              onPress={() => navigation.goBack()}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>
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
  content: {
    alignSelf: 'center',
    maxWidth: 560,
    paddingHorizontal: 20,
    paddingVertical: 20,
    width: '100%',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 14,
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
    marginBottom: 14,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
  },
  fieldLabel: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 2,
  },
  categoryHint: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 10,
    marginTop: -4,
  },
  categorySelector: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  categorySelectorText: {
    color: colors.ink,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  categoryPlaceholder: {
    color: colors.muted,
  },
  categorySelectorArrow: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '800',
    marginLeft: 12,
  },
  categoryOptions: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  categoryOption: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  categoryOptionBorder: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
  },
  categoryCheckbox: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 5,
    borderWidth: 1,
    height: 20,
    justifyContent: 'center',
    marginRight: 10,
    width: 20,
  },
  categoryCheckboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryCheckboxMark: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '800',
  },
  categoryOptionText: {
    color: colors.ink,
    flex: 1,
    fontSize: 14,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    backgroundColor: '#EFF3F0',
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: colors.surface,
  },
  locationButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.infoSoft,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    marginBottom: 12,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  locationButtonDisabled: {
    opacity: 0.6,
  },
  locationButtonText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  coordinates: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 12,
  },
  cancelButton: {
    alignItems: 'center',
    marginTop: 14,
    padding: 10,
  },
  cancelText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700',
  },
});
