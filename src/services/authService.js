import api from '../api/api';

export const logout = async () => {
  try {
    await api.post('/auth/logout'); // backend radi tokenVersion++
  } catch {
    // čak i ako padne – čistimo frontend
  } finally {
    localStorage.clear();
    window.location.href = '/login';
  }
};
