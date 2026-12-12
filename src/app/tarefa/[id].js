import { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    PanResponder,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import api, { mensagensDeErro } from '../../api';
export default function DetalheTarefa() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [tarefa, setTarefa] = useState(null);
    const [erro, setErro] = useState('');

    const [ids, setIds] = useState([]);

    // Guarda a ordem das tarefas, a mesma da lista
    useEffect(() => {
        async function carregarIds() {
            try {
                const resposta = await api.get('/tarefas');
                setIds(resposta.data.map((item) => String(item.id)));
            } catch (e) {
                // Sem a lista, o detalhe funciona, só não desliza
                setIds([]);
            }
        }
        carregarIds();
    }, []);

    useEffect(() => {
        // Evita que uma resposta atrasada apareça depois de trocar de tarefa
        let ativo = true;
        setTarefa(null);
        setErro('');

        async function carregarTarefa() {
            try {
                const resposta = await api.get(`/tarefas/${id}`);
                if (ativo) setTarefa(resposta.data);
            } catch (e) {
                if (ativo) setErro(mensagensDeErro(e).join('\n'));
            }
        }
        carregarTarefa();

        return () => {
            ativo = false;
        };
    }, [id]);

    const posicao = ids.indexOf(String(id));

    const anterior = posicao > 0 ? ids[posicao - 1] : null;
    const proxima = posicao !== -1 ? ids[posicao + 1] ?? null : null;

    // Troca a tarefa sem empilhar outra tela
    function abrirTarefa(novoId) {
        if (novoId) router.setParams({ id: novoId });
    }

    // Deslizar para a esquerda: próxima. Para a direita: anterior
    const gesto = useMemo(
        () =>
            PanResponder.create({
                // Só assume o toque se o movimento for na horizontal
                onMoveShouldSetPanResponder: (evento, { dx, dy }) =>
                    Math.abs(dx) > 20 && Math.abs(dx) > Math.abs(dy) * 2,
                onPanResponderRelease: (evento, { dx }) => {
                    if (Math.abs(dx) < 60) return;
                    abrirTarefa(dx < 0 ? proxima : anterior);
                },
            }),
        [anterior, proxima, router]
    );

    return (

        <SafeAreaView style={styles.tela} edges={['bottom']}>
            <View style={styles.conteudo} {...gesto.panHandlers}>
                {tarefa === null && erro === '' && (
                    <ActivityIndicator size="large" color="#1B5E9A" />
                )}

                {erro !== '' && <Text style={styles.erro}>{erro}</Text>}
                {tarefa !== null && (
                    <View style={styles.card}>
                        <View
                            style={[styles.faixa, { backgroundColor: tarefa.prioridade_cor }]}
                        />
                        <Text style={styles.titulo}>{tarefa.texto}</Text>
                        <Text style={styles.rotulo}>Prioridade</Text>
                        <Text style={{ color: tarefa.prioridade_cor }}>
                            ● {tarefa.prioridade}
                        </Text>
                        <Text style={styles.rotulo}>Projeto</Text>
                        <Text style={styles.valor}>{tarefa.projeto}</Text>
                        <Text style={styles.rotulo}>Responsável</Text>
                        <Text style={styles.valor}>{tarefa.usuario}</Text>
                        <Text style={styles.rotulo}>Situação</Text>
                        <Text style={styles.valor}>
                            {tarefa.concluida_em ? 'Concluída' : 'Pendente'}
                        </Text>
                    </View>
                )}
                {posicao !== -1 && (
                    <View style={styles.barra}>
                        <Pressable
                            onPress={() => abrirTarefa(anterior)}
                            disabled={!anterior}
                            accessibilityRole="button"
                            style={styles.botaoBarra}
                        >
                            <Text style={[styles.textoBarra, !anterior && styles.textoApagado]}>
                                ‹ Anterior
                            </Text>
                        </Pressable>
                        <Text style={styles.posicao}>
                            {posicao + 1} de {ids.length}
                        </Text>
                        <Pressable
                            onPress={() => abrirTarefa(proxima)}
                            disabled={!proxima}
                            accessibilityRole="button"
                            style={styles.botaoBarra}
                        >
                            <Text style={[styles.textoBarra, !proxima && styles.textoApagado]}>
                                Próxima ›
                            </Text>
                        </Pressable>
                    </View>
                )}
                <Pressable
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    style={styles.botaoVoltar}
                >
                    <Text style={styles.textoVoltar}>Voltar para a lista</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    tela: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },

    conteudo: {
        flex: 1,
        padding: 16,
    },

    erro: {
        color: '#B91C1C',
    },

    card: {

        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        padding: 16,
        overflow: 'hidden',
    },

    // Os valores negativos anulam o padding do card
    faixa: {
        height: 6,
        marginTop: -16,
        marginHorizontal: -16,
        marginBottom: 16,
    },

    titulo: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1E293B',
        marginBottom: 8,

    },

    rotulo: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#64748B',
        marginTop: 12,
    },

    valor: {
        fontSize: 16,
        color: '#1E293B',
    },

    barra: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        marginTop: 16,
    },

    botaoBarra: {
        paddingVertical: 14,
        paddingHorizontal: 16,
    },

    textoBarra: {
        color: '#1B5E9A',
        fontSize: 16,
        fontWeight: 'bold',
    },

    textoApagado: {
        color: '#CBD5E1',
    },

    posicao: {
        color: '#64748B',
        fontSize: 14,
    },

    botaoVoltar: {
        alignSelf: 'center',
        padding: 12,
        marginTop: 16,
    }, textoVoltar: {
        color: '#1B5E9A',
        fontSize: 16,
        fontWeight: 'bold',
    },

});