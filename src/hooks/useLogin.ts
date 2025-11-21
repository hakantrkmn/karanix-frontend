import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';

export function useLogin() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            if (!res.ok) throw new Error('Login failed');

            const data = await res.json();
            login(data.access_token);
        } catch (err) {
            setError('Invalid credentials');
        }
    };

    return {
        username,
        setUsername,
        password,
        setPassword,
        error,
        handleSubmit,
    };
}

