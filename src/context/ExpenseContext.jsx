import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storageUtils';
import { sampleTransactions } from '../data/sampleTransactions';
const ExpenseContext = createContext(null);
const defaults = { monthly: 30000, categories: { 'Food & Dining': 6000, Transportation: 3000, Shopping: 4000, 'Bills & Utilities': 4000, Rent: 16000 } };
export function ExpenseProvider({ children }) {
  const [transactions, setTransactions] = useState(() => readStorage('mintly.transactions', []));
  const [budgets, setBudgets] = useState(() => readStorage('mintly.budgets', defaults));
  const [preferences, setPreferences] = useState(() => readStorage('mintly.preferences', { currency: 'INR', theme: 'light' }));
  useEffect(() => { writeStorage('mintly.transactions', transactions); }, [transactions]);
  useEffect(() => { writeStorage('mintly.budgets', budgets); }, [budgets]);
  useEffect(() => { writeStorage('mintly.preferences', preferences); document.documentElement.dataset.theme = preferences.theme; }, [preferences]);
  const addTransaction = transaction => setTransactions(prev => [{ ...transaction, id: crypto.randomUUID(), amount: Math.round(Number(transaction.amount) * 100) / 100 }, ...prev]);
  const updateTransaction = transaction => setTransactions(prev => prev.map(t => t.id === transaction.id ? { ...transaction, amount: Math.round(Number(transaction.amount) * 100) / 100 } : t));
  const deleteTransaction = id => setTransactions(prev => prev.filter(t => t.id !== id));
  const loadSamples = () => setTransactions(sampleTransactions);
  const clearData = () => { setTransactions([]); setBudgets(defaults); };
  const value = useMemo(() => ({ transactions, setTransactions, budgets, setBudgets, preferences, setPreferences, addTransaction, updateTransaction, deleteTransaction, loadSamples, clearData }), [transactions, budgets, preferences]);
  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}
export const useExpenses = () => { const context = useContext(ExpenseContext); if (!context) throw new Error('useExpenses must be used inside ExpenseProvider'); return context; };
