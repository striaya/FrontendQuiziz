import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const register = (data) => api.post('/register', data);
export const login = (data) => api.post('/login', data);
export const logout = () => api.post('/logout');

// Courses
export const getCourses = () => api.get('/courses');
export const getCourse = (slug) => api.get(`/courses/${slug}`);
export const createCourse = (data) => api.post('/courses', data);
export const updateCourse = (slug, data) => api.put(`/courses/${slug}`, data);
export const deleteCourse = (slug) => api.delete(`/courses/${slug}`);

// Sets
export const createSet = (courseSlug, data) => api.post(`/courses/${courseSlug}/sets`, data);
export const deleteSet = (courseSlug, setId) => api.delete(`/courses/${courseSlug}/sets/${setId}`);

// Lessons
export const createLesson = (data) => api.post('/lessons', data);
export const deleteLesson = (id) => api.delete(`/lessons/${id}`);
export const checkAnswer = (lessonId, contentId, data) => api.post(`/lessons/${lessonId}/contents/${contentId}/check`, data);
export const completeLesson = (lessonId) => api.put(`/lessons/${lessonId}/complete`);

// User
export const registerCourse = (slug) => api.post(`/courses/${slug}/register`);
export const getUserProgress = () => api.get('/users/progress');

export default api;
