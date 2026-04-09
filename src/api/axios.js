import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5001/api', // تأكد إن ده بورت السيرفر بتاعك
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