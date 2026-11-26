import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  AuthShell,
  BrandHeader,
  colors,
  FormField,
  FormMessage,
  PasswordVisibilityButton,
  PrimaryButton,
  RolePicker,
} from '../components/auth/AuthComponents';
import { tiposConta } from '../constants/constants';
import AuthService from '../services/authService';
import { emailValido, normalizarTipoConta } from '../utils/conta';
import { obterMensagemErro } from '../utils/errors';

export default function LoginScreen({ navigation, route }) {
  const [role, setRole] = useState(normalizarTipoConta(route.params?.tipo));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (route.params?.tipo) {
        setRole(normalizarTipoConta(route.params.tipo));
      }
      if (route.params?.email) {
        setEmail(route.params.email);
      }
      if (route.params?.cadastroConcluido) {
        setMessageType('info');
        setMessage('Conta criada. Entre com seu e-mail e sua senha.');
        navigation.setParams({ cadastroConcluido: undefined });
      }
    });

    return unsubscribe;
  }, [
    navigation,
    route.params?.cadastroConcluido,
    route.params?.email,
    route.params?.tipo,
  ]);

  async function handleLogin() {
    if (!emailValido(email)) {
      setMessageType('error');
      setMessage('Informe um e-mail válido.');
      return;
    }

    if (!password) {
      setMessageType('error');
      setMessage('Informe sua senha.');
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);
    setMessage('');
    try {
      const account = await AuthService.login(role, email, password);
      setPassword('');
      navigation.replace(
        role === tiposConta.ORGAO ? 'Orgao' : 'Usuario',
        { account }
      );
    } catch (error) {
      setMessageType('error');
      setMessage(obterMensagemErro(error, 'Não foi possível entrar. Tente novamente.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell>
      <BrandHeader />

      <View style={styles.card}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>BEM-VINDO(A)</Text>
          <Text style={styles.title}>Entre na sua conta</Text>
          <Text style={styles.description}>
            {role === tiposConta.ORGAO
              ? 'Acesse a área do órgão e acompanhe os atendimentos.'
              : 'Acompanhe suas solicitações e ajude a cuidar da cidade.'}
          </Text>
        </View>

        <RolePicker
          value={role}
          onChange={(nextRole) => {
            setRole(nextRole);
            setMessage('');
          }}
        />

        <FormField
          autoCapitalize="none"
          keyboardType="email-address"
          label="E-mail"
          onChangeText={(value) => {
            setEmail(value);
            setMessage('');
          }}
          placeholder="voce@email.com"
          value={email}
        />

        <FormField
          label="Senha"
          onChangeText={(value) => {
            setPassword(value);
            setMessage('');
          }}
          placeholder="Digite sua senha"
          rightAction={
            <PasswordVisibilityButton
              visible={passwordVisible}
              onPress={() => setPasswordVisible((visible) => !visible)}
            />
          }
          secureTextEntry={!passwordVisible}
          value={password}
        />

        <FormMessage variant={messageType}>{message}</FormMessage>

        <PrimaryButton
          disabled={isSubmitting}
          label={isSubmitting ? 'Entrando...' : 'Entrar'}
          onPress={handleLogin}
        />

        <View style={styles.registrationPrompt}>
          <Text style={styles.promptText}>Ainda não tem uma conta?</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => navigation.navigate('Cadastro', { tipo: role })}
          >
            <Text style={styles.linkText}>Cadastre-se</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.footer}>
        Uma cidade melhor começa com a participação de todos.
      </Text>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: '#E8EEEA',
    borderRadius: 24,
    borderWidth: 1,
    elevation: 2,
    padding: 22,
    shadowColor: '#21372C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
  },
  heading: {
    marginBottom: 21,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 8,
  },
  title: {
    color: colors.ink,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  description: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },
  registrationPrompt: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    justifyContent: 'center',
    marginTop: 20,
  },
  promptText: {
    color: colors.muted,
    fontSize: 13,
  },
  linkText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
  },
  footer: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 20,
    textAlign: 'center',
  },
});
