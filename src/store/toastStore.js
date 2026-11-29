import { create } from 'zustand';

export const useToastStore = create((set) => ({
  toasts: [],

  showToast: ({ title, actionLabel, actionTo, variant = 'success' }) => {
    const id = `tst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({
      toasts: [
        ...state.toasts.slice(-2),
        { id, title, actionLabel, actionTo, variant },
      ],
    }));

    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 3200);
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));

export default useToastStore;
