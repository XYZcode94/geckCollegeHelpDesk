import { create } from 'zustand';

interface UIState {
  isMobileMenuOpen: boolean;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  selectedGalleryCategory: string;
  setSelectedGalleryCategory: (category: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  selectedGalleryCategory: 'All',
  setSelectedGalleryCategory: (category: string) => set({ selectedGalleryCategory: category }),
}));