
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function SeletorOpcoes({
    rotulo,
    opcoes,
    valor,
    onMudar,
}) {
    return (
        <View style={styles.bloco}>
            <Text style={styles.rotulo}>{rotulo}</Text>

            <View style={styles.linha}>
                {opcoes.map((opcao) => {
                    const marcada = opcao.valor === valor;
                    const cor = opcao.cor || '#1B5E9A';

                    return (
                        <Pressable
                            key={opcao.valor}
                            onPress={() => onMudar(opcao.valor)}
                            accessibilityRole="radio"
                            accessibilityState={{ checked: marcada }}
                            style={[
                                styles.chip,
                                {
                                    borderColor: cor,
                                    backgroundColor: marcada
                                        ? cor
                                        : '#FFFFFF',
                                },
                            ]}
                        >
                            <Text
                                style={[
                                    styles.texto,
                                    {
                                        color: marcada
                                            ? '#FFFFFF'
                                            : cor,
                                    },
                                ]}
                            >
                                {opcao.texto}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    bloco: {
        marginBottom: 16,
    },
    rotulo: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1E293B',
        marginBottom: 8,
    },
    linha: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        borderWidth: 1,
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    texto: {
        fontSize: 14,
        fontWeight: '600',
    },
});
