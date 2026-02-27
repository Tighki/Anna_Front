import axios from 'axios';

// При сборке в Docker задайте REACT_APP_API_URL (URL бэкенда, например https://api.example.com/api)
const API_BASE_URL =
  process.env.REACT_APP_API_URL != null && process.env.REACT_APP_API_URL !== ''
    ? process.env.REACT_APP_API_URL
    : 'http://192.168.1.182:5000/api';

// Создание экземпляра axios с базовой конфигурацией
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Интерцептор для добавления токена к запросам
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Интерцептор для обработки ошибок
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

// API методы для авторизации
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

// API методы для пользователей
export const usersAPI = {
  getUsers: () => api.get('/users'),
  getUser: (id) => api.get(`/users/${id}`),
};

// API методы для классов
export const classesAPI = {
  getClasses: () => api.get('/classes'),
  getClass: (id) => api.get(`/classes/${id}`),
  createClass: (classData) => api.post('/classes', classData),
};

// API методы для предметов
export const subjectsAPI = {
  getSubjects: () => api.get('/subjects'),
  getSubject: (id) => api.get(`/subjects/${id}`),
  createSubject: (subjectData) => api.post('/subjects', subjectData),
};

// API методы для оценок
export const gradesAPI = {
  getStudentGrades: (studentId, params = {}) => 
    api.get(`/grades/student/${studentId}`, { params }),
  getGrade: (id) => api.get(`/grades/${id}`),
  createGrade: (gradeData) => api.post('/grades', gradeData),
};

// API методы для домашних заданий
export const homeworkAPI = {
  getClassHomework: (classId, params = {}) => 
    api.get(`/homework/class/${classId}`, { params }),
  getStudentHomework: (studentId) => 
    api.get(`/homework/student/${studentId}`),
  getHomework: (id) => api.get(`/homework/${id}`),
  createHomework: (homeworkData) => api.post('/homework', homeworkData),
};

// API методы для расписания
export const scheduleAPI = {
  getClassSchedule: (classId, params = {}) => 
    api.get(`/schedule/class/${classId}`, { params }),
  getStudentSchedule: (studentId, params = {}) => 
    api.get(`/schedule/student/${studentId}`, { params }),
  createSchedule: (scheduleData) => api.post('/schedule', scheduleData),
};

export default api;
