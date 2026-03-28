import axios from './axiosConfig';

const API_BASE = 'http://localhost:8080/api/auth';

export const login = async (credentials: { username: string; password: string }) => {
  const response = await axios.post(`${API_BASE}/login`, credentials);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await axios.get('/user/whoami');
  console.log(response); // DEBUG aici
  return response.data;
};


export const register = async (data: {
  username: string;
  firstName: string;
  lastName: string;
  password: string;
  confirmPassword?: string;
  hasShelter?: boolean;
}) => {
  const response = await axios.post(`${API_BASE}/register`, data);
  return response.data;
};
