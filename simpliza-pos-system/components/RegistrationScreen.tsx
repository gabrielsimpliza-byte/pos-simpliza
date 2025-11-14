import React, { useState, FormEvent } from 'react';
import { useApp } from '../context/AppContext';
import { WaiterPOSLogo } from './Icons';

interface RegistrationScreenProps {
  onNavigateToLogin: () => void;
}

const RegistrationScreen: React.FC<RegistrationScreenProps> = ({ onNavigateToLogin }) => {
    const { dispatch } = useApp();
    const [formData, setFormData] = useState({
        establishmentName: '',
        cpfCnpj: '',
        cep: '',
        address: '',
        phone: '',
        name: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const validateCpfCnpj = (value: string): boolean => {
        const cleaned = value.replace(/\D/g, '');
        return cleaned.length === 11 || cleaned.length === 14;
    };
    
    const handleCepBlur = async () => {
        const cep = formData.cep.replace(/\D/g, '');
        if (cep.length === 8) {
            try {
                const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
                if (response.ok) {
                    const data = await response.json();
                    if (!data.erro) {
                        setFormData(prev => ({
                            ...prev,
                            address: `${data.logradouro}, ${data.bairro} - ${data.localidade}/${data.uf}`
                        }));
                    }
                }
            } catch (err) {
                console.error("Erro ao buscar CEP:", err);
            }
        }
    };
    
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (formData.password !== formData.confirmPassword) {
            setError('As senhas não coincidem.');
            return;
        }
        
        if (!validateCpfCnpj(formData.cpfCnpj)) {
            setError('CPF ou CNPJ inválido.');
            return;
        }

        dispatch({
            type: 'REGISTER_USER',
            payload: {
                establishmentName: formData.establishmentName,
                cpfCnpj: formData.cpfCnpj,
                cep: formData.cep,
                address: formData.address,
                phone: formData.phone,
                name: formData.name,
                username: formData.username,
                email: formData.email,
                password: formData.password,
            }
        });

        setSuccess('Cadastro realizado com sucesso! Você já pode fazer o login.');
        setTimeout(() => {
            onNavigateToLogin();
        }, 2000);
    };

    const InputField: React.FC<{id: string, label: string, type?: string, value: string, required?: boolean, onBlur?: () => void}> = 
        ({id, label, type = "text", value, required = true, onBlur}) => (
        <div className="relative">
            <input 
                id={id} 
                name={id}
                type={type} 
                value={value} 
                onChange={handleChange} 
                onBlur={onBlur}
                required={required} 
                className="peer w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white" 
                placeholder=" " 
            />
            <label htmlFor={id} className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">
                {label}
            </label>
        </div>
    );

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-100 dark:bg-slate-900 p-4">
            <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-2xl shadow-xl dark:bg-slate-800 animate-fade-in">
                <div className="text-center">
                    <WaiterPOSLogo className="w-16 h-16 mx-auto text-blue-500" />
                    <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">Criar Conta</h1>
                    <p className="text-slate-500 dark:text-slate-400">Preencha seus dados para começar.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <fieldset className="space-y-4">
                        <legend className="text-lg font-semibold text-slate-800 dark:text-white border-b-2 border-blue-500 pb-1 mb-3 w-full">Dados de Acesso</legend>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <InputField id="name" label="Seu Nome" value={formData.name} />
                             <InputField id="username" label="Usuário" value={formData.username} />
                             <InputField id="email" label="Email" type="email" value={formData.email} />
                             <div></div> {/* Spacer */}
                             <InputField id="password" label="Senha" type="password" value={formData.password} />
                             <InputField id="confirmPassword" label="Confirmar Senha" type="password" value={formData.confirmPassword} />
                        </div>
                    </fieldset>

                    <fieldset className="space-y-4">
                         <legend className="text-lg font-semibold text-slate-800 dark:text-white border-b-2 border-blue-500 pb-1 mb-3 w-full">Dados do Estabelecimento</legend>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField id="establishmentName" label="Nome do Estabelecimento" value={formData.establishmentName} />
                            <InputField id="cpfCnpj" label="CPF ou CNPJ" value={formData.cpfCnpj} />
                            <InputField id="phone" label="Telefone" type="tel" value={formData.phone} />
                            <InputField id="cep" label="CEP" value={formData.cep} onBlur={handleCepBlur} />
                            <div className="md:col-span-2">
                                <InputField id="address" label="Endereço" value={formData.address} />
                            </div>
                        </div>
                    </fieldset>

                    {error && <p className="text-sm text-center text-red-500 animate-fade-in">{error}</p>}
                    {success && <p className="text-sm text-center text-green-500 animate-fade-in">{success}</p>}

                    <div className="pt-4">
                        <button
                            type="submit"
                            className="w-full px-4 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800 transition-colors duration-300"
                        >
                            Cadastrar
                        </button>
                    </div>
                </form>
                <div className="text-center">
                    <button onClick={onNavigateToLogin} className="text-sm text-blue-600 hover:underline dark:text-blue-400">
                        Já tem uma conta? Voltar para o Login
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RegistrationScreen;