import { create } from 'zustand';

export const useTenantStore = create((set) => ({
  tenantId: null,
  userRole: null,
  isLoggedIn: false,
  setTenantId: (id) => set({ tenantId: id }),
  setUserRole: (role) => set({ userRole: role }),
  login: (id, role) => set({ tenantId: id, userRole: role, isLoggedIn: true }),
  logout: () => set({ tenantId: null, userRole: null, isLoggedIn: false }),
}));
