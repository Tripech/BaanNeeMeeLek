import { create, StateCreator } from 'zustand';

export type BillItem = { id: string; bettype: string; number_text: string; amount: number };
export type Bill = { id?: string; name?: string; round_id?: string; items: BillItem[] };

type State = {
  currentBill: Bill;
  setBillMeta: (meta: Partial<Bill>) => void;
  addItem: (item: BillItem) => void;
  updateItem: (id: string, patch: Partial<BillItem>) => void;
  removeItem: (id: string) => void;
  resetBill: () => void;
};

const createState: StateCreator<State> = (set) => ({
  currentBill: { items: [] },
  setBillMeta: (meta: Partial<Bill>) => set((s) => ({ currentBill: { ...s.currentBill, ...meta } })),
  addItem: (item: BillItem) => set((s) => ({ currentBill: { ...s.currentBill, items: [...s.currentBill.items, item] } })),
  updateItem: (id: string, patch: Partial<BillItem>) =>
    set((s) => ({ currentBill: { ...s.currentBill, items: s.currentBill.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) } })),
  removeItem: (id: string) => set((s) => ({ currentBill: { ...s.currentBill, items: s.currentBill.items.filter((it) => it.id !== id) } })),
  resetBill: () => set({ currentBill: { items: [] } }),
});

export const useStore = create<State>(createState as unknown as StateCreator<State>);

