import { create } from 'zustand'
import api from '../api/client'

const useWardrobeStore = create((set, get) => ({
  items: [],
  loading: false,
  error: null,

  fetchItems: async (filters = {}) => {
    set({ loading: true, error: null })
    try {
      const { data } = await api.get('/wardrobe/items', { params: filters })
      set({ items: data, loading: false })
    } catch (e) {
      set({ error: e.message, loading: false })
    }
  },

  addItem: (item) => set((s) => ({ items: [item, ...s.items] })),

  removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
}))

export default useWardrobeStore
