import axios from 'axios';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';

const api = axios.create({
  baseURL: '/api',//'http://localhost:8085',
  withCredentials: true, // OBAVEZNO: Omogućava slanje kolačića
});

// Automatsko dodavanje CSRF tokena u svaki zahtjev
api.interceptors.request.use((config) => {
  const csrfToken = Cookies.get('XSRF-TOKEN');
  if (csrfToken) {
    config.headers['X-XSRF-TOKEN'] = csrfToken;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});


api.interceptors.response.use(
  (response) => {
    
    if (response.config.url.endsWith('/auth/logout')) {
      
      Cookies.remove('XSRF-TOKEN', { path: '/' });
   
      localStorage.clear();
    }
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Funkcija za sigurno dobijanje ID-ja iz tokena
export const getUserIdFromToken = () => {
  // Zamijeni 'SESSION' sa tačnim imenom tvog JWT kolačića
  const token = Cookies.get('SESSION') || Cookies.get('JWT'); 
  
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    // Backend obično ID stavlja u polje 'id', 'userId' ili 'sub'
    return decoded.id || decoded.userId || decoded.sub;
  } catch (error) {
    console.error("Greška pri dekodiranju tokena:", error);
    return null;
  }
};

// U api.js dodaj i ovo:
export const getUsernameFromToken = () => {
  const token = Cookies.get('SESSION') || Cookies.get('JWT') || Cookies.get('XSRF-TOKEN');
  if (!token) return null;
  try {
    const decoded = jwtDecode(token);
    // Vrati 'sub' (standard za username u JWT-u) ili 'username'
    return decoded.sub || decoded.username; 
  } catch (error) {
    return null;
  }
};

export default api;
