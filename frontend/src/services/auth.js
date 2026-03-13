import api from './api';

export const login = async (email, password) => {
  const response = await api.post('/login', { email, password });
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

export const register = async (email, password) => {
  return await api.post('/register', { email, password });
};

export const logout = () => {
  localStorage.removeItem('token');
};

export const getReservations = async () => {
  return await api.get('/reservations');
};

export const createReservation = async (reservationData) => {
  return await api.post('/reservations', reservationData);
};
