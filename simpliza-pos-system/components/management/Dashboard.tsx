import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { TableStatus, OrderItem } from '../../types';
import { DollarSignIcon, ClockIcon, TableIcon, BoxIcon, TrendingUpIcon, TrendingDownIcon } from '../Icons';

const Dashboard: React.FC = () => {
    const { state } = useApp();

    const occupiedTables = state.tables.filter(t => t.status === TableStatus.Occupied).length;
    const occupiedComandas = state.comandas.filter(c => c.status === TableStatus.Occupied).length;

    const openValue = useMemo(() => 
        state.tables
            .filter(t => t.status === TableStatus.Occupied)
            .reduce((sum, table) => sum + table.order.total, 0) +
        state.comandas
            .filter(c => c.status === TableStatus.Occupied)
            .reduce((sum, comanda) => sum + comanda.order.total, 0),
        [state.tables, state.comandas]
    );

    const calculateOrderItemTotal = (item: OrderItem): number => {
        const productSubtotal = item.product.price * item.quantity;
        const addonsSubtotal = item.addons?.reduce((addonSum, addon) => {
            return addonSum + (addon.price * addon.quantity * item.quantity);
        }, 0) || 0;
        return productSubtotal + addonsSubtotal;
    };

    const dailyRevenue = useMemo(() => {
        const today = new Date();
        const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
        return state.salesHistory
            .filter(item => item.id >= startOfToday)
            .reduce((sum, item) => sum + calculateOrderItemTotal(item), 0);
    }, [state.salesHistory]);

    const monthlyRevenue = useMemo(() => {
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).getTime();
        return state.salesHistory
            .filter(item => item.id >= startOfMonth)
            .reduce((sum, item) => sum + calculateOrderItemTotal(item), 0);
    }, [state.salesHistory]);
    
    const previousMonthRevenue = 46500;
    const percentageDifference = previousMonthRevenue > 0 
        ? ((monthlyRevenue - previousMonthRevenue) / previousMonthRevenue) * 100 
        : monthlyRevenue > 0 ? 100 : 0;

    const topProducts = useMemo(() => {
        const productCounts: { [key: string]: { name: string, quantity: number } } = {};
        state.salesHistory.forEach(item => {
            const id = item.product.id.toString();
            if (!productCounts[id]) {
                productCounts[id] = { name: item.product.name, quantity: 0 };
            }
            productCounts[id].quantity += item.quantity;
        });

        return Object.values(productCounts)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);

    }, [state.salesHistory]);

    const StatCard: React.FC<{
        icon: React.ReactNode;
        title: string;
        value: string;
        color: string;
        comparison?: { value: number; label: string };
    }> = ({ icon, title, value, color, comparison }) => {
        const isPositive = comparison && comparison.value >= 0;

        return (
            <div className={`p-4 rounded-xl shadow-lg flex flex-col justify-between bg-gradient-to-br ${color}`}>
                <div className="flex items-center space-x-4">
                    <div className="text-3xl text-white/80">{icon}</div>
                    <div>
                        <p className="text-sm text-white/90">{title}</p>
                        <p className="text-2xl font-bold text-white">{value}</p>
                    </div>
                </div>
                {comparison && (
                    <div className={`flex items-center justify-end text-xs font-semibold mt-1 ${isPositive ? 'text-green-200' : 'text-red-200'}`}>
                        {isPositive ? <TrendingUpIcon className="w-4 h-4 mr-1"/> : <TrendingDownIcon className="w-4 h-4 mr-1"/>}
                        <span>{Math.abs(comparison.value).toFixed(1)}%</span>
                        <span className="font-normal ml-1 text-white/90">{comparison.label}</span>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="p-4 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <StatCard icon={<DollarSignIcon />} title="Faturamento Diário" value={`R$ ${dailyRevenue.toFixed(2)}`} color="from-green-500 to-green-600" />
                <StatCard 
                    icon={<DollarSignIcon />} 
                    title="Faturamento do Mês" 
                    value={`R$ ${monthlyRevenue.toFixed(2)}`} 
                    color="from-purple-500 to-purple-600"
                />
                <StatCard 
                    icon={<ClockIcon />} 
                    title="Faturamento Mês Anterior" 
                    value={`R$ ${previousMonthRevenue.toFixed(2)}`} 
                    color="from-cyan-500 to-cyan-600"
                    comparison={{ value: percentageDifference, label: "de variação" }}
                />
                <StatCard icon={<ClockIcon />} title="Valor em Aberto" value={`R$ ${openValue.toFixed(2)}`} color="from-blue-500 to-blue-600" />
                <StatCard icon={<TableIcon />} title="Mesas Ocupadas" value={`${occupiedTables} / ${state.numberOfTables}`} color="from-orange-500 to-orange-600" />
                <StatCard icon={<BoxIcon />} title="Comandas Abertas" value={`${occupiedComandas} / ${state.numberOfComandas}`} color="from-yellow-500 to-yellow-600" />
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold mb-3 text-slate-800 dark:text-white">Top 5 Produtos Mais Vendidos</h3>
                {topProducts.length > 0 ? (
                    <ul className="space-y-2">
                        {topProducts.map((p, index) => (
                            <li key={index} className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                                <span>{index + 1}. {p.name}</span>
                                <span className="font-semibold bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full text-sm">{p.quantity} un.</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-slate-500 dark:text-slate-400 text-center py-4">Nenhuma venda registrada ainda.</p>
                )}
            </div>
        </div>
    );
};

export default Dashboard;