import { create } from 'zustand'
import type { TransactionType } from '@/core/domain'

interface UIState {
  quickOpen: boolean
  quickType: TransactionType
  searchOpen: boolean
  openQuick: (type?: TransactionType) => void
  closeQuick: () => void
  setSearchOpen: (open: boolean) => void
}

export const useUI = create<UIState>((set) => ({
  quickOpen: false,
  quickType: 'expense',
  searchOpen: false,
  openQuick: (type = 'expense') => set({ quickOpen: true, quickType: type }),
  closeQuick: () => set({ quickOpen: false }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
}))
