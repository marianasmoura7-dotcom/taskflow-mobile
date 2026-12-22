
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import api, { mensagensDeErro } from '../../api';

export default function DetalheTarefa() {
    const { id } = useLocalSearchParams();
    const router = useRouter();

    const [tarefa, setTarefa] = useState(null);
    const [erro, setErro] = useState('');

    useFocusEffect(
        useCallback(() => {
            async function carregarTarefa() {
                try {
                    setErro('');

                    const resposta = await api.get(`/tarefas/${id}`);

                    setTarefa(resposta.data);

                } catch (e) {
                    setErro(mensagensDeErro(e).join('\n'));
                }
            }

            carregarTarefa();
        }, [id])
    );

    function confirmarExclusao() {
        Alert.alert(
            'Excluir tarefa',
            'Deseja mesmo excluir esta tarefa?',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel',
                },
                {
                    text: 'Excluir',
                    style: 'destructive',
                    onPress: excluir,
                },
            ]
        );
    }

    async function excluir() {
        try {
            await api.delete(`/tarefas/${id}`);

            router.back();

        } catch (e) {
            setErro(mensagensDeErro(e).join('\n'));
        }
    }

    if (tarefa === null) {
        return (
            <View style={styles.centro}>
                {erro ? (
                    <Text style={styles.erro}>{erro}</Text>
                ) : (
                    <ActivityIndicator
                        size="large"
                        color="#1B5E9A"
                    />
                )}
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.tela} edges={['bottom']}>

            <View style={styles.conteudo}>

                <View style={styles.card}>
                    <Text style={styles.titulo}>
                        {tarefa.texto}
                    </Text>

                    <Text style={styles.rotulo}>Prioridade</Text>
                    <Text style={styles.valor}>
                        {tarefa.prioridade}
                    </Text>

                    <Text style={styles.rotulo}>Projeto</Text>
                    <Text style={styles.valor}>
                        {tarefa.projeto}
                    </Text>

                    <Text style={styles.rotulo}>Responsável</Text>
                    <Text style={styles.valor}>
                        {tarefa.usuario}
                    </Text>

                    <Text style={styles.rotulo}>Situação</Text>
                    <Text style={styles.valor}>
                        {tarefa.coluna === 'concluido'
                            ? 'Concluída'
                            : tarefa.coluna === 'andamento'
                                ? 'Em andamento'
                                : 'A fazer'}
                    </Text>
                </View>

                {erro !== '' && (
                    <Text style={styles.erro}>{erro}</Text>
                )}

                <View style={styles.acoes}>

                    <Pressable
                        onPress={() =>
                            router.push(`/formulario?id=${id}`)
                        }
                        style={[styles.botao, styles.editar]}
                    >
                        <Text style={styles.textoEditar}>
                            Editar
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={confirmarExclusao}
                        style={[styles.botao, styles.excluir]}
                    >
                        <Text style={styles.textoExcluir}>
                            Excluir
                        </Text>
                    </Pressable>

                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    tela: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    centro: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    conteudo: {
        padding: 16,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    titulo: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    rotulo: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#64748B',
        marginTop: 16,
    },
    valor: {
        fontSize: 16,
        color: '#1E293B',
    },
    acoes: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
    },
    botao: {
        flex: 1,
        borderRadius: 10,
        paddingVertical: 13,
        alignItems: 'center',
        borderWidth: 1,
    },
    editar: {
        borderColor: '#1B5E9A',
        backgroundColor: '#EFF6FF',
    },
    excluir: {
        borderColor: '#FCA5A5',
        backgroundColor: '#FEF2F2',
    },
    textoEditar: {
        color: '#1B5E9A',
        fontSize: 16,
        fontWeight: 'bold',
    },
    textoExcluir: {
        color: '#B91C1C',
        fontSize: 16,
        fontWeight: 'bold',
    },
    erro: {
        color: '#B91C1C',
        marginTop: 12,
        textAlign: 'center',
    },
});
