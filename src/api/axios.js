import axios from 'axios';

const API = axios.create({
    baseURL: "https://manorent-backend-production.up.railway.app/api", // تأكد إن ده بورت السيرفر بتاعك
});

// إضافة الـ Token تلقائياً في كل Request لو موجود
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default API;