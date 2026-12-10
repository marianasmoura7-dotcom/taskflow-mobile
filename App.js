import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View, Text } from 'react-native';
import { AuthProvider, useAuth } from './src/contextos/AuthContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Login from './src/telas/Login';
import Tarefas from './src/telas/Tarefas';

function Telas() {
  const { logado, carregando } = useAuth();
  if (carregando) {
    return (
      <View style={styles.carregando}>
        <ActivityIndicator size="large" color="#1014ee" />
      </View>
    );
  }
  return logado ? <Tarefas /> : <Login />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Telas />
        <StatusBar style="dark" />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

// function Home() {
//   return (
//     <View style={styles.container}>
//       <Text style={styles.logo}>TaskFlow</Text>
//       <Text style={styles.subtitulo}>Suas tarefas no
//         bolso</Text>
//       <View style={styles.card}>

//         <Text style={styles.cardTitulo}>Dia 1 concluído </Text>
//         <Text style={styles.cardTexto}>
//           O app está rodando no meu celular!
//         </Text>

//       </View>
//       <StatusBar style="auto" />
//     </View>
//   );
// }

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1014ee',
  },
  subtitulo: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  cardTexto: {
    fontSize: 14,
    color: '#666',
  },
});
