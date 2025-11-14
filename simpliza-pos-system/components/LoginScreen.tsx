import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { WaiterPOSLogo } from './Icons';

interface LoginScreenProps {
  onNavigateToRegister: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onNavigateToRegister }) => {
  const { state, dispatch } = useApp();
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    const inputLower = emailOrUsername.toLowerCase();
    const defaultUser = inputLower === 'garcom' && password === '123';
    const registeredUser = state.users.find(u => 
        (u.email.toLowerCase() === inputLower || u.username.toLowerCase() === inputLower) && 
        u.password === password
    );

    if (defaultUser || registeredUser) {
      setError('');
      // Dispatching with the new payload structure. The reducer will handle the logic.
      dispatch({ type: 'LOGIN', payload: { emailOrUsername: emailOrUsername, password } });
    } else {
      setError('Email/usuário ou senha inválidos.');
      setEmailOrUsername('');
      setPassword('');
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-slate-100 dark:bg-slate-900">
      <div className="w-full max-w-sm p-8 space-y-8 bg-white rounded-2xl shadow-xl dark:bg-slate-800 animate-fade-in">
        <div className="text-center">
            <WaiterPOSLogo className="w-20 h-20 mx-auto text-blue-500" />
            <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">Waiter POS</h1>
            <p className="text-slate-500 dark:text-slate-400">Bem-vindo de volta</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="relative">
            <input
              id="email"
              type="text"
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              required
              className="block px-4 py-3 w-full text-slate-900 bg-slate-50 rounded-lg border border-slate-300 appearance-none dark:text-white dark:border-slate-600 dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 peer"
              placeholder=" "
            />
             <label
              htmlFor="email"
              className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] start-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4"
            >
              Email ou Usuário
            </label>
          </div>
          <div className="relative">
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="block px-4 py-3 w-full text-slate-900 bg-slate-50 rounded-lg border border-slate-300 appearance-none dark:text-white dark:border-slate-600 dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 peer"
              placeholder=" "
            />
            <label
              htmlFor="password"
              className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] start-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4"
            >
              Senha
            </label>
          </div>

          {error && <p className="text-sm text-center text-red-500 animate-fade-in">{error}</p>}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full px-4 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800 transition-colors duration-300"
            >
              Entrar
            </button>
          </div>
        </form>
        <div className="text-center">
            <button onClick={onNavigateToRegister} className="text-sm text-blue-600 hover:underline dark:text-blue-400">
                Não tem uma conta? Cadastre-se
            </button>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;