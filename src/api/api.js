import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: 'http://localhost:8085',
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

export default api;
