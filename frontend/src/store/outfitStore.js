import { create } from 'zustand'
import api from '../api/client'

const useOutfitStore = create((set) => ({
  outfits: [],
  loading: false,

  fetchOutfits: async () => {
    set({ loading: true })
    try {
      const { data } = await api.get('/outfits')
      set({ outfits: data, loading: false })
    } catch {
      set({ loading: false })
    }
  },

  addOutfit: (outfit) => set((s) => ({ outfits: [outfit, ...s.outfits] })),
}))

export default useOutfitStore
