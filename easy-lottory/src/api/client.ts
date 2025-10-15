import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.example.com';
const API_KEY = process.env.EXPO_PUBLIC_API_KEY || 'PUBLIC_API_KEY_PLACEHOLDER';

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
  },
});

export default {
  post: (url: string, data?: any) => client.post(url, data).then((r) => r.data),
  get: (url: string, params?: any) => client.get(url, { params }).then((r) => r.data),
};
