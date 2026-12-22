
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';

import api, { mensagensDeErro } from '../api';
import { useAuth } from '../contextos/AuthContext';
import SeletorOpcoes from '../componentes/SeletorOpcoes';

const SITUACOES = [
    { valor: 'afazer', texto: 'A fazer' },
    { valor: 'andamento', texto: 'Em andamento' },
    { valor: 'concluido', texto: 'Concluída' },
];

export default function Formulario() {
    const params = useLocalSearchParams();
    const id = Array.isArray(params.id) ? params.id[0] : params.id;

    const router = useRouter();
    const { usuario } = useAuth();

    const editando = !!id;

    const [texto, setTexto] = useState('');
    const [idPrioridade, setIdPrioridade] = useState(null);
    const [usuarioId, setUsuarioId] = useState(usuario?.id ?? null);
    const [projetoId, setProjetoId] = useState(null);
    const [coluna, setColuna] = useState('afazer');

    const [prioridades, setPrioridades] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [projetos, setProjetos] = useState([]);

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erros, setErros] = useState([]);

    useEffect(() => {
        let ativo = true;

        async function carregarDados() {
            try {
                const [
                    rPrioridades,
                    rUsuarios,
                    rProjetos,
                ] = await Promise.all([
                    api.get('/prioridades'),
                    api.get('/usuarios'),
                    api.get('/projetos'),
                ]);

                const prioridadesAtivas = rPrioridades.data.filter(
                    (p) => p.ativo !== false
                );

                if (!ativo) return;

                setPrioridades(prioridadesAtivas);
                setUsuarios(rUsuarios.data);
                setProjetos(rProjetos.data);

                if (!editando) {
                    setIdPrioridade(prioridadesAtivas[0]?.id ?? null);
                    setUsuarioId(usuario?.id ?? rUsuarios.data[0]?.id ?? null);
                    setProjetoId(rProjetos.data[0]?.id ?? null);
                }

                if (editando) {
                    const resposta = await api.get(`/tarefas/${id}`);
                    const tarefa = resposta.data;

                    if (!ativo) return;

                    setTexto(tarefa.texto ?? '');
                    setIdPrioridade(tarefa.id_prioridade ?? null);
                    setUsuarioId(tarefa.usuario_id ?? null);
                    setProjetoId(tarefa.idprojeto ?? null);
                    setColuna(tarefa.coluna ?? 'afazer');
                }
            } catch (e) {
                if (ativo) {
                    setErros(mensagensDeErro(e));
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        carregarDados();

        return () => {
            ativo = false;
        };
    }, [id]);

    async function salvar() {
        setErros([]);

        if (!texto.trim()) {
            setErros(['Digite a descrição da tarefa.']);
            return;
        }

        if (usuarioId == null) {
            setErros(['Selecione um responsável.']);
            return;
        }

        if (idPrioridade == null) {
            setErros(['Selecione uma prioridade.']);
            return;
        }

        setSalvando(true);

        const dados = {
            texto: texto.trim(),
            coluna,
            id_prioridade: idPrioridade,
            usuario_id: usuarioId,
            idprojeto: projetoId,
        };

        try {
            if (editando) {
                await api.put(`/tarefas/${id}`, dados);
            } else {
                await api.post('/tarefas', dados);
            }

            router.back();
        } catch (e) {
            setErros(mensagensDeErro(e));
        } finally {
            setSalvando(false);
        }
    }

    if (carregando) {
        return (
            <View style={styles.centro}>
                <ActivityIndicator size="large" color="#1B5E9A" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.tela} edges={['bottom']}>
            <Stack.Screen
                options={{
                    title: editando ? 'Editar tarefa' : 'Nova tarefa',
                }}
            />

            <ScrollView
                contentContainerStyle={styles.conteudo}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.rotulo}>Tarefa</Text>

                <TextInput
                    style={styles.campoTexto}
                    value={texto}
                    onChangeText={setTexto}
                    placeholder="Descreva a tarefa"
                    multiline
                />

                <Text style={styles.rotulo}>Responsável</Text>

                <View style={styles.caixaPicker}>
                    <Picker
                        selectedValue={usuarioId}
                        onValueChange={setUsuarioId}
                    >
                        <Picker.Item
                            label="Selecione um responsável"
                            value={null}
                        />

                        {usuarios.map((u) => (
                            <Picker.Item
                                key={u.id}
                                label={u.nome}
                                value={u.id}
                            />
                        ))}
                    </Picker>
                </View>

                <Text style={styles.rotulo}>Projeto</Text>

                <View style={styles.caixaPicker}>
                    <Picker
                        selectedValue={projetoId}
                        onValueChange={setProjetoId}
                    >
                        <Picker.Item
                            label="Nenhum projeto"
                            value={null}
                        />

                        {projetos.map((p) => (
                            <Picker.Item
                                key={p.id}
                                label={p.nome}
                                value={p.id}
                            />
                        ))}
                    </Picker>
                </View>

                <SeletorOpcoes
                    rotulo="Prioridade"
                    opcoes={prioridades.map((p) => ({
                        valor: p.id,
                        texto: p.descricao || 'Sem descrição',
                        cor: p.cor || '#94A3B8',
                    }))}
                    valor={idPrioridade}
                    onMudar={setIdPrioridade}
                />

                <SeletorOpcoes
                    rotulo="Situação"
                    opcoes={SITUACOES}
                    valor={coluna}
                    onMudar={setColuna}
                />

                {erros.length > 0 && (
                    <View style={styles.caixaErros}>
                        {erros.map((mensagem, i) => (
                            <Text key={i} style={styles.erro}>
                                • {mensagem}
                            </Text>
                        ))}
                    </View>
                )}

                <Pressable
                    onPress={salvar}
                    disabled={salvando}
                    style={styles.botao}
                >
                    {salvando ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.textoBotao}>
                            Salvar
                        </Text>
                    )}
                </Pressable>
            </ScrollView>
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
    },
    conteudo: {
        padding: 16,
    },
    rotulo: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1E293B',
        marginBottom: 8,
    },
    campoTexto: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        minHeight: 80,
        marginBottom: 16,
        textAlignVertical: 'top',
    },
    caixaPicker: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        marginBottom: 16,
    },
    caixaErros: {
        backgroundColor: '#FEF2F2',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
    },
    erro: {
        color: '#B91C1C',
    },
    botao: {
        backgroundColor: '#1B5E9A',
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: 'center',
    },
    textoBotao: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
