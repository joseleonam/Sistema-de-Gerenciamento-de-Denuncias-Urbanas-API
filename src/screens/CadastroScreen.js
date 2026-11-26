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

export default function CadastroScreen({ navigation, route }) {
  const [role, setRole] = useState(normalizarTipoConta(route.params?.tipo));
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (route.params?.tipo) {
        setRole(normalizarTipoConta(route.params.tipo));
      }
    });

    return unsubscribe;
  }, [navigation, route.params?.tipo]);

  function clearMessage() {
    setMessage('');
  }

  async function handleRegistration() {
    if (!name.trim()) {
      setMessageType('error');
      setMessage(
        role === tiposConta.ORGAO
          ? 'Informe o nome do órgão.'
          : 'Informe seu nome.'
      );
      return;
    }

    if (
      role === tiposConta.USUARIO &&
      cpf.replace(/\D/g, '').length !== 11
    ) {
      setMessageType('error');
      setMessage('Informe um CPF válido com 11 números.');
      return;
    }

    if (!emailValido(email)) {
      setMessageType('error');
      setMessage('Informe um e-mail válido.');
      return;
    }

    if (password.length < 8) {
      setMessageType('error');
      setMessage('A senha deve ter pelo menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setMessageType('error');
      setMessage('As senhas não conferem.');
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);
    setMessage('');
    try {
      await AuthService.register(role, {
        nome: name,
        cpf,
        email,
        telefone: phone,
        senha: password,
      });
      setPassword('');
      setConfirmPassword('');
      navigation.navigate('Login', {
        tipo: role,
        email: email.trim(),
        cadastroConcluido: true,
      });
    } catch (error) {
      setMessageType('error');
      setMessage(
        obterMensagemErro(
          error,
          'Não foi possível criar a conta. Tente novamente.'
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }


  return (
    <AuthShell>
      <BrandHeader />

      <View style={styles.card}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>PARTICIPE DA MUDANÇA</Text>
          <Text style={styles.title}>Crie sua conta</Text>
          <Text style={styles.description}>
            Escolha o tipo de acesso e preencha seus dados.
          </Text>
        </View>

        <RolePicker
          value={role}
          onChange={(nextRole) => {
            setRole(nextRole);
            clearMessage();
          }}
        />

        <FormField
          label={
            role === tiposConta.ORGAO ? 'Nome do órgão' : 'Nome completo'
          }
          onChangeText={(value) => {
            setName(value);
            clearMessage();
          }}
          placeholder={
            role === tiposConta.ORGAO
              ? 'Ex.: Secretaria de Serviços Urbanos'
              : 'Como podemos chamar você?'
          }
          value={name}
        />

        {role === tiposConta.USUARIO && (
          <FormField
            keyboardType="numeric"
            label="CPF"
            maxLength={14}
            onChangeText={(value) => {
              setCpf(value);
              clearMessage();
            }}
            placeholder="000.000.000-00"
            value={cpf}
          />
        )}

        <FormField
          autoCapitalize="none"
          keyboardType="email-address"
          label="E-mail"
          onChangeText={(value) => {
            setEmail(value);
            clearMessage();
          }}
          placeholder="voce@email.com"
          value={email}
        />

        <FormField
          keyboardType="phone-pad"
          label="Telefone (opcional)"
          onChangeText={(value) => {
            setPhone(value);
            clearMessage();
          }}
          placeholder="(00) 00000-0000"
          value={phone}
        />

        <FormField
          label="Senha"
          onChangeText={(value) => {
            setPassword(value);
            clearMessage();
          }}
          placeholder="Mínimo de 8 caracteres"
          rightAction={
            <PasswordVisibilityButton
              visible={passwordVisible}
              onPress={() => setPasswordVisible((visible) => !visible)}
            />
          }
          secureTextEntry={!passwordVisible}
          value={password}
        />

        <FormField
          label="Confirmar senha"
          onChangeText={(value) => {
            setConfirmPassword(value);
            clearMessage();
          }}
          placeholder="Digite a senha novamente"
          secureTextEntry={!passwordVisible}
          value={confirmPassword}
        />

        <FormMessage variant={messageType}>{message}</FormMessage>

        <PrimaryButton
          disabled={isSubmitting}
          label={isSubmitting ? 'Criando conta...' : 'Criar conta'}
          onPress={handleRegistration}
        />

        <View style={styles.loginPrompt}>
          <Text style={styles.promptText}>Já tem uma conta?</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() =>  navigation.navigate('Login', { tipo: role })}
          >
            <Text style={styles.linkText}>Entrar</Text>
          </Pressable>
        </View>
      </View>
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
  loginPrompt: {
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
});
