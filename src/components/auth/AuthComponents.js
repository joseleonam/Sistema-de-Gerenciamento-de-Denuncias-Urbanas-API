import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const colors = {
  background: '#F3F7F5',
  surface: '#FFFFFF',
  ink: '#1C2A25',
  muted: '#718078',
  border: '#DCE6E0',
  primary: '#176B55',
  primaryDark: '#105541',
  danger: '#A93636',
  dangerSoft: '#FFF0EF',
  info: '#285B4C',
  infoSoft: '#EDF7F1',
};

export function AuthShell({ children }) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function BrandHeader() {
  return (
    <View style={styles.brand}>
      <View style={styles.brandMark}>
        <Text style={styles.brandMarkText}>DU</Text>
        <View style={styles.brandDot} />
      </View>
      <View>
        <Text style={styles.brandTitle}>DENÚNCIAS</Text>
        <Text style={styles.brandSubtitle}>URBANAS</Text>
      </View>
    </View>
  );
}

export function RolePicker({ value, onChange }) {
  return (
    <View style={styles.rolePicker} accessibilityRole="radiogroup">
      <RoleOption
        label="Cidadão"
        subtitle="Conta pessoal"
        selected={value === 'usuario'}
        onPress={() => onChange('usuario')}
      />
      <RoleOption
        label="Órgão"
        subtitle="Responsável"
        selected={value === 'orgao'}
        onPress={() => onChange('orgao')}
      />
    </View>
  );
}

function RoleOption({ label, subtitle, selected, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.roleOption, selected && styles.roleOptionSelected]}
    >
      <Text style={[styles.roleLabel, selected && styles.roleLabelSelected]}>
        {label}
      </Text>
      <Text style={styles.roleSubtitle}>{subtitle}</Text>
    </Pressable>
  );
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  secureTextEntry = false,
  rightAction,
  maxLength,
  multiline = false,
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View
        style={[
          styles.inputContainer,
          multiline && styles.multilineInputContainer,
        ]}
      >
        <TextInput
          accessibilityLabel={label}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={multiline ? 4 : 1}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9AA69F"
          secureTextEntry={secureTextEntry}
          style={[styles.input, multiline && styles.multilineInput]}
          textAlignVertical={multiline ? 'top' : 'center'}
          value={value}
        />
        {rightAction}
      </View>
    </View>
  );
}

export function PasswordVisibilityButton({ visible, onPress }) {
  return (
    <Pressable
      accessibilityLabel={visible ? 'Ocultar senha' : 'Mostrar senha'}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={styles.visibilityButton}
    >
      <Text style={styles.visibilityText}>{visible ? 'Ocultar' : 'Mostrar'}</Text>
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        disabled && styles.primaryButtonDisabled,
        pressed && !disabled && styles.primaryButtonPressed,
      ]}
    >
      <Text style={styles.primaryButtonText}>{label}</Text>
      <Text style={styles.primaryButtonArrow}>›</Text>
    </Pressable>
  );
}

export function FormMessage({ children, variant = 'error' }) {
  if (!children) return null;

  const isError = variant === 'error';

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.message,
        isError ? styles.errorMessage : styles.infoMessage,
      ]}
    >
      <Text
        style={[
          styles.messageText,
          isError ? styles.errorText : styles.infoText,
        ]}
      >
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 28,
  },
  content: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  brand: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    marginBottom: 26,
  },
  brandMark: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 16,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  brandMarkText: {
    color: colors.surface,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  brandDot: {
    backgroundColor: '#B9E66A',
    borderColor: colors.background,
    borderRadius: 6,
    borderWidth: 2,
    height: 12,
    position: 'absolute',
    right: -2,
    top: -2,
    width: 12,
  },
  brandTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  brandSubtitle: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 3.2,
    marginTop: 2,
  },
  rolePicker: {
    backgroundColor: '#E7EEEA',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 5,
    marginBottom: 20,
    padding: 5,
  },
  roleOption: {
    alignItems: 'center',
    borderRadius: 12,
    flex: 1,
    justifyContent: 'center',
    minHeight: 54,
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  roleOptionSelected: {
    backgroundColor: colors.surface,
    elevation: 2,
    shadowColor: '#24352C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  roleLabel: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700',
  },
  roleLabelSelected: {
    color: colors.primaryDark,
  },
  roleSubtitle: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 2,
  },
  field: {
    marginBottom: 15,
  },
  fieldLabel: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
  },
  inputContainer: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 52,
    paddingHorizontal: 14,
  },
  input: {
    color: colors.ink,
    flex: 1,
    fontSize: 15,
    minHeight: 50,
    paddingVertical: 10,
  },
  multilineInputContainer: {
    alignItems: 'stretch',
    minHeight: 112,
    paddingVertical: 7,
  },
  multilineInput: {
    minHeight: 96,
  },
  visibilityButton: {
    marginLeft: 8,
    paddingVertical: 8,
  },
  visibilityText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 5,
    minHeight: 54,
    paddingHorizontal: 18,
  },
  primaryButtonPressed: {
    backgroundColor: colors.primaryDark,
    transform: [{ scale: 0.99 }],
  },
  primaryButtonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: colors.surface,
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  primaryButtonArrow: {
    color: colors.surface,
    fontSize: 24,
    fontWeight: '400',
    lineHeight: 26,
    position: 'absolute',
    right: 18,
  },
  message: {
    borderRadius: 12,
    marginBottom: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  errorMessage: {
    backgroundColor: colors.dangerSoft,
  },
  infoMessage: {
    backgroundColor: colors.infoSoft,
  },
  messageText: {
    fontSize: 13,
    lineHeight: 19,
  },
  errorText: {
    color: colors.danger,
  },
  infoText: {
    color: colors.info,
  },
});
