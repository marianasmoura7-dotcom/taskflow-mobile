import { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store'


const AuthContext = createContext(null);

export function AuthProvider({ children }) {
const [token, setToken] = useState(null );
const [usuario, setUsuario] = useState(null);
const [carregando, setCarregando] = useState(true);
useEffect(() => {
    async function carregarLogin() {
        try {
            const tokenArmazenado = await SecureStore.getItemAsync('token');
           const usuarioArmazenado = await SecureStore.getItemAsync('usuario');
           setToken(tokenArmazenado);
           setUsuario(usuarioArmazenado ? JSON.parse(usuarioArmazenado) : null);
        } finally {
            setCarregando(false);
        }
    }

    carregarLogin();
}, []);

async function login(dadosUsuario, novoToken) { 
    setUsuario(dadosUsuario);
    setToken(novoToken);
    await SecureStore.setItemAsync('token', novoToken);
    await SecureStore.setItemAsync('usuario', JSON.stringify(dadosUsuario));
 };
  setUsuario(dadosUsuario); 
  setToken(novoToken);
}


async function logout() { 
    setUsuario(null); 
    setToken(null);
    await SecureStore.removeItemAsync('token');
    await SecureStore.removeItemAsync('usuario');
 
const logado = !!token;
return (
    <AuthContext.Provider value={{ token, usuario, logado, login, logout, carregando }}>
        {children}
    </AuthContext.Provider>
);
}
export function useAuth() {
const contexto = useContext(AuthContext);
if (!contexto) {
throw new Error('useAuth deve ser usado dentro do AuthProvider');
}


return contexto; 

}