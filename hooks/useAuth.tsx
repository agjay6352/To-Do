import React, { useState, useEffect, useContext, createContext, ReactNode } from 'react';
import { User } from '../types';

// --- Mock Authentication Service ---
const MOCK_USER: User = {
    uid: 'mock_user_123',
    displayName: 'Alex Doe',
    photoURL: `https://i.pravatar.cc/150?u=alexdoe`,
};

let authStateListener: ((user: User | null) => void) | null = null;

const onAuthStateChanged = (callback: (user: User | null) => void) => {
    authStateListener = callback;
    // Check initial state from session storage
    const storedUser = sessionStorage.getItem('mockUser');
    if (storedUser) {
        callback(JSON.parse(storedUser));
    } else {
        callback(null);
    }
    return () => { // Unsubscribe function
        authStateListener = null;
    };
};

const signInWithGoogle = async (): Promise<User> => {
    sessionStorage.setItem('mockUser', JSON.stringify(MOCK_USER));
    if (authStateListener) {
        authStateListener(MOCK_USER);
    }
    return MOCK_USER;
};

const signOut = async (): Promise<void> => {
    sessionStorage.removeItem('mockUser');
    if (authStateListener) {
        authStateListener(null);
    }
};
// --- End Mock Authentication Service ---


interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: () => Promise<User>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(currentUser => {
            setUser(currentUser);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const value = {
        user,
        loading,
        login: signInWithGoogle,
        logout: signOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
