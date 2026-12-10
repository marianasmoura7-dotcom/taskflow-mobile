import { useState } from 'react';
import {
    Image,
    KeyboardAvoidingView,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
    ActivityIndicator,

} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context';
import api, { mensagensDeErro } from '../api';
import { useAuth } from '../contextos/AuthContext';
export default function Login() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    async function entrar() {
        if (email.trim() === '' || senha === '') {
            setErro('Preencha o e-mail e a senha.');
            return;
        }
        setErro('');
        setCarregando(true);
        try {
            const resposta = await api.post('/auth/login', {
                email: email.trim(), senha,
            });
            const { usuario, token } = resposta.data;
            await login(usuario, token);
        } catch (e) {
            setErro(mensagensDeErro(e).join('\n'));
        } finally {
            setCarregando(false);
        }
    }
    return (

        <SafeAreaView style={styles.tela}>
            <KeyboardAvoidingView behavior="padding" style={styles.conteudo}>
                <Image
                    source={require('../../assets/logo.png')}
                    style={styles.logo}
                />
                <Text style={styles.titulo}>TaskFlow</Text>
                <Text style={styles.subtitulo}>Entre para ver suas tarefas</Text>
                <Text style={styles.rotulo}>E-mail</Text>

                <TextInput
                    style={styles.campo}
                    placeholder="seu@email.com"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                />
                <Text style={styles.rotulo}>Senha</Text>
                <View style={styles.linhaSenha}>

                    <TextInput
                        style={[styles.campo, styles.campoSenha]}
                        placeholder="Sua senha"
                        value={senha}
                        onChangeText={setSenha}
                        secureTextEntry={!mostrarSenha}
                        autoCapitalize="none"

                    />

                    <Pressable
                        onPress={() => setMostrarSenha(!mostrarSenha)}
                        accessibilityRole="button"
                        style={styles.botaoOlho}
                    >
                        <Text style={styles.textoOlho}>
                            {mostrarSenha ? 'Ocultar' : 'Mostrar'}
                        </Text>
                    </Pressable>
                </View>
                {erro !== '' && <Text style={styles.erro}>{erro}</Text>}
                onChangeText={(texto) => {
                    setEmail(texto);
                    setErro('');
                }}

                <Pressable
                    onPress={entrar}
                    disabled={carregando}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                        styles.botao,
                        pressed && styles.botaoPressionado,
                    ]}
                >
                    {carregando ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                        <Text style={styles.textoBotao}>Entrar</Text>
                    )}
                </Pressable>
            </KeyboardAvoidingView>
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
        justifyContent: 'center',
        padding: 24,
    },

    logo: {
        width: 88,
        height: 88,
        alignSelf: 'center',
        marginBottom: 12,
    },

    titulo: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1B5E9A',
        textAlign: 'center',
    },
    subtitulo: {
        fontSize: 15,
        color: '#64748B',
        textAlign: 'center',
        marginBottom: 16,

    },

    rotulo: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1E293B',
        marginTop: 16,
        marginBottom: 6,

    },

    campo: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,

    },
    linhaSenha: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    campoSenha: {
        flex: 1,
    },
    botaoOlho: {
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    textoOlho: {
        color: '#1B5E9A',
        fontWeight: 'bold',
    },
    erro: {
        color: '#B91C1C',
        marginTop: 4,
        fontSize: 14,
    },
    botao: {

        backgroundColor: '#1B5E9A',
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 24,

    },

    botaoPressionado: {
        backgroundColor: '#164A7A',
    },

    textoBotao: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});