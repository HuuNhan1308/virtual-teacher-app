import React, { createContext, useContext, useState} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const AuthContext = createContext({
    token: null as string | null,
    isAuthenticated: false,
    authenticate: (token: string) => Promise.resolve(),
    logout: () => Promise.resolve()
})

const AuthContextProvider = ({ children }: { children: React.ReactNode }) => {
    const [token, setToken] = useState<string | null>(null)

    async function authenticate(token: string) {
        setToken(token)
        try {
            await AsyncStorage.setItem('token', token)
        } catch (error) {
            console.error('Error saving token:', error)
        }
    }

    async function logout() {
        try {
            await AsyncStorage.removeItem('token')
            setToken(null)
        } catch (error) {
            console.error('Error logging out:', error)
        }
    }

    const value = {
        token: token,
        isAuthenticated: !!token,
        authenticate,
        logout
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContextProvider;
