import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import Login from './src/telas/Login';

export default function App() {
  return (
    <SafeAreaProvider>
      <Login />
    </SafeAreaProvider>
  );
}

function Home() {
  return (
      <View style={styles.container}>
        <Text style={styles.logo}>TaskFlow</Text>
      <Text style={styles.subtitulo}>Suas tarefas no
        bolso</Text>
      <View style={styles.card}>

        <Text style={styles.cardTitulo}>Dia 1 concluído </Text>
        <Text style={styles.cardTexto}>
          O app está rodando no meu celular!
        </Text>

      </View>
      <StatusBar style="auto" />
    </View>
  );
}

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
