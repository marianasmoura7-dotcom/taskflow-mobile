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

// As três colunas do kanban, com o texto que aparece no app

const SITUACOES = [

    { valor: 'afazer', texto: 'A fazer' },

    { valor: 'andamento', texto: 'Em andamento' },

    { valor: 'concluido', texto: 'Concluída' },

];
export default function Formulario() {

    const { id } = useLocalSearchParams();

    const router = useRouter();

    const { usuario } = useAuth();

    const editando = !!id;

    // Os campos da tarefa

    const [texto, setTexto] = useState('');

    const [idPrioridade, setIdPrioridade] = useState(2);

    const [usuarioId, setUsuarioId] = useState(usuario?.id);

    const [projetoId, setProjetoId] = useState(null);

    const [coluna, setColuna] = useState('afazer');

    // As listas que vêm da API

    const [prioridades, setPrioridades] = useState([]);

    const [usuarios, setUsuarios] = useState([]);

    const [projetos, setProjetos] = useState([]);

    const [carregando, setCarregando] = useState(true);

    const [salvando, setSalvando] = useState(false);

    const [erros, setErros] = useState([]);
    useEffect(() => {

        async function carregarDados() {
            try {
                const [rPrioridades, rUsuarios, rProjetos] = await Promise.all([
                    api.get('/prioridades'),
                    api.get('/usuarios'),
                    api.get('/projetos'),

                ]);
                setPrioridades(rPrioridades.data);
                setUsuarios(rUsuarios.data);
                setProjetos(rProjetos.data);
                setProjetoId(rProjetos.data[0]?.id);
                if (editando) {
                    const resposta = await api.get(`/tarefas/${id}`);
                    const tarefa = resposta.data;
                    setTexto(tarefa.texto);
                    setIdPrioridade(tarefa.idprioridade);
                    setUsuarioId(tarefa.usuario_id);
                    setProjetoId(tarefa.projeto_id);
                    setColuna(tarefa.coluna);

                }

            } catch (e) {
                setErros(mensagensDeErro(e));
            } finally {
                setCarregando(false);
            }

        }
        carregarDados();

    }, [id]);
    async function salvar() {
        setErros([]);
        setSalvando(true);
        const dados = {
            texto: texto.trim(),
            coluna,
            idprioridade: id_prioridade,
            usuario_id: usuario_id,
            projeto_id: idprojeto,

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
                    options={{ title: editando ? 'Editar tarefa' : 'Nova tarefa' }}
                />
                <ScrollView
                    contentContainerStyle={styles.conteudo}
                    keyboardShouldPersistTaps="handled"
                >