const now = new Date();
const day = (monthOffset, dayNum) => { const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, dayNum); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export const sampleTransactions = [
  { id:'demo-1', title:'Monthly salary', amount:62000, type:'income', category:'Salary', date:day(0,1), paymentMethod:'Bank transfer', notes:'Fictional demo transaction' },
  { id:'demo-2', title:'Apartment rent', amount:16000, type:'expense', category:'Rent', date:day(0,2), paymentMethod:'UPI', notes:'Fictional demo transaction' },
  { id:'demo-3', title:'Weekly groceries', amount:2450, type:'expense', category:'Food & Dining', date:day(0,4), paymentMethod:'UPI', notes:'Fictional demo transaction' },
  { id:'demo-4', title:'Metro and cab', amount:890, type:'expense', category:'Transportation', date:day(0,5), paymentMethod:'Card', notes:'Fictional demo transaction' },
  { id:'demo-5', title:'Freelance landing page', amount:8500, type:'income', category:'Freelance', date:day(0,7), paymentMethod:'Bank transfer', notes:'Fictional demo transaction' },
  { id:'demo-6', title:'Internet and electricity', amount:2300, type:'expense', category:'Bills & Utilities', date:day(0,9), paymentMethod:'UPI', notes:'Fictional demo transaction' },
  { id:'demo-7', title:'Online course', amount:1499, type:'expense', category:'Education', date:day(-1,12), paymentMethod:'Card', notes:'Fictional demo transaction' },
  { id:'demo-8', title:'Dinner with friends', amount:1850, type:'expense', category:'Food & Dining', date:day(-1,15), paymentMethod:'UPI', notes:'Fictional demo transaction' },
  { id:'demo-9', title:'Monthly salary', amount:62000, type:'income', category:'Salary', date:day(-1,1), paymentMethod:'Bank transfer', notes:'Fictional demo transaction' },
  { id:'demo-10', title:'New headphones', amount:3999, type:'expense', category:'Shopping', date:day(-2,18), paymentMethod:'Card', notes:'Fictional demo transaction' },
  { id:'demo-11', title:'Design project', amount:12000, type:'income', category:'Freelance', date:day(-2,21), paymentMethod:'Bank transfer', notes:'Fictional demo transaction' },
  { id:'demo-12', title:'Streaming subscription', amount:499, type:'expense', category:'Subscriptions', date:day(-2,22), paymentMethod:'Card', notes:'Fictional demo transaction' }
];
