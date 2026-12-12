import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import api, { mensagensDeErro } from '../api';
import CartaoTarefa from '../componentes/CartaoTarefa';

export default function Tarefas() {
    const router = useRouter();
    const [tarefas, setTarefas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);
    const [erro, setErro] = useState('');

    // Busca as tarefas: ao abrir, ao puxar e no "Tentar de novo"
    async function carregarTarefas() {
        try {
            setErro('');
            const resposta = await api.get('/tarefas');
            setTarefas(resposta.data);
        } catch (e) {
            setErro(mensagensDeErro(e).join('\n'));
        } finally {
            setCarregando(false);
            setAtualizando(false);
        }
    }

    useEffect(() => {
        carregarTarefas();
    }, []);

    // Puxar a lista para baixo
    function atualizar() {
        setAtualizando(true);
        carregarTarefas();
    }

    // Botão da tela de erro
    function tentarDeNovo() {
        setCarregando(true);
        carregarTarefas();
    }

    // Tarefas sem data de conclusão
    const pendentes = tarefas.filter(
        (tarefa) => !tarefa.concluida_em
    ).length;

    if (carregando) {
        return (
            <View style={styles.centro}>
                <ActivityIndicator size="large" color="#1B5E9A" />
            </View>
        );
    }

    if (erro !== '') {
        return (
            <View style={styles.centro}>
                <Text style={styles.erro}>{erro}</Text>
                <Pressable
                    onPress={tentarDeNovo}
                    accessibilityRole="button"
                    style={styles.botao}
                >
                    <Text style={styles.textoBotao}>Tentar de novo</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.tela} edges={['bottom']}>
            <FlatList
                data={tarefas}
                keyExtractor={(tarefa) => String(tarefa.id)}
                renderItem={({ item }) => (
                    <CartaoTarefa
                        tarefa={item}
                        onPress={() => router.push(`/tarefa/${item.id}`)}
                    />
                )}
                contentContainerStyle={styles.lista}
                ListHeaderComponent={
                    <Text style={styles.resumo}>
                        {tarefas.length} tarefa(s), {pendentes} pendente(s)
                    </Text>
                }
                ItemSeparatorComponent={() => <View style={styles.separador} />}
                ListEmptyComponent={
                    <Text style={styles.vazio}>
                        Nenhuma tarefa por aqui. Puxe para baixo para atualizar.
                    </Text>
                }
                refreshing={atualizando}
                onRefresh={atualizar}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    tela: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    lista: {
        padding: 16,
    },
    resumo: {
        fontSize: 15,
        color: '#64748B',
        marginBottom: 12,
    },
    separador: {
        height: 1,
        backgroundColor: '#CBD5E1',
        marginVertical: 8,
    },
    vazio: {
        fontSize: 15,
        color: '#64748B',
        textAlign: 'center',
        marginTop: 40,
    },
    centro: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#F8FAFC',
    },
    erro: {
        color: '#B91C1C',
        fontSize: 15,
        textAlign: 'center',
    },
    botao: {
        backgroundColor: '#1B5E9A',
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 24,
        marginTop: 16,
    },
    textoBotao: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
