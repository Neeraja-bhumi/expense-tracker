import { describe, it, expect } from 'vitest';
import { validAmount, totalIncome, totalExpenses, currentBalance, categoryTotals, monthlyTransactions, budgetUtilization, savingsRate, filterByDateRange } from '../src/utils/calculations';
const tx = [
  { id:'1', type:'income', amount:1000, category:'Salary', date:'2026-10-01' },
  { id:'2', type:'expense', amount:250.5, category:'Food & Dining', date:'2026-10-02' },
  { id:'3', type:'expense', amount:49.5, category:'Food & Dining', date:'2026-10-03' },
  { id:'4', type:'income', amount:500, category:'Freelance', date:'2026-09-01' }
];
describe('financial calculations', () => {
  it('calculates income and expenses', () => { expect(totalIncome(tx)).toBe(1500); expect(totalExpenses(tx)).toBe(300); });
  it('calculates current balance', () => expect(currentBalance(tx)).toBe(1200));
  it('aggregates expenses by category', () => expect(categoryTotals(tx)).toEqual({ 'Food & Dining': 300 }));
  it('filters transactions by month', () => expect(monthlyTransactions(tx, '2026-10')).toHaveLength(3));
  it('calculates budget utilization and caps display at 100%', () => { expect(budgetUtilization(80,100)).toBe(80); expect(budgetUtilization(120,100)).toBe(100); expect(budgetUtilization(10,0)).toBe(0); });
  it('handles savings rate and zero income', () => { expect(savingsRate([{type:'income',amount:1000},{type:'expense',amount:250}])).toBe(75); expect(savingsRate([{type:'expense',amount:10}])).toBe(0); });
  it('filters by an inclusive date range', () => expect(filterByDateRange(tx,'2026-10-02','2026-10-03').map(t=>t.id)).toEqual(['2','3']));
  it('handles empty transactions', () => { expect(totalIncome([])).toBe(0); expect(totalExpenses([])).toBe(0); expect(currentBalance([])).toBe(0); expect(categoryTotals([])).toEqual({}); });
  it('validates finite positive amounts', () => { expect(validAmount(1)).toBe(true); expect(validAmount(0)).toBe(false); expect(validAmount(-2)).toBe(false); expect(validAmount('NaN')).toBe(false); expect(validAmount(Infinity)).toBe(false); });
});
