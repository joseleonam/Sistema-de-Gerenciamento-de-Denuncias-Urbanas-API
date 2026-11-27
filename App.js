import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AtendimentoDetalheScreen from './src/screens/AtendimentoDetalheScreen';
import AtendimentoFormScreen from './src/screens/AtendimentoFormScreen';
import CadastroScreen from './src/screens/CadastroScreen';
import DenunciaDetalheScreen from './src/screens/DenunciaDetalheScreen';
import DenunciaFormScreen from './src/screens/DenunciaFormScreen';
import LoginScreen from './src/screens/LoginScreen';
import OrgaoScreen from './src/screens/OrgaoScreen';
import UsuarioScreen from './src/screens/UsuarioScreen';
import { colors } from './src/components/auth/AuthComponents';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Cadastro" component={CadastroScreen} />
          <Stack.Screen name="Usuario" component={UsuarioScreen} />
          <Stack.Screen name="Orgao" component={OrgaoScreen} />
          <Stack.Screen name="DenunciaForm" component={DenunciaFormScreen} />
          <Stack.Screen
            name="AtendimentoForm"
            component={AtendimentoFormScreen}
          />
          <Stack.Screen
            name="AtendimentoDetalhe"
            component={AtendimentoDetalheScreen}
          />
          <Stack.Screen
            name="DenunciaDetalhe"
            component={DenunciaDetalheScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
