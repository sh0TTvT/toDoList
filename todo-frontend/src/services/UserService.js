import axios from 'axios';
import AuthService from './AuthService';

const API_URL = '/api/users';

// 创建axios实例
const axiosInstance = axios.create({
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 添加请求拦截器
axiosInstance.interceptors.request.use(
  config => {
    console.log('发送请求:', config);
    return config;
  },
  error => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

// 添加响应拦截器
axiosInstance.interceptors.response.use(
  response => {
    console.log('收到响应:', response);
    return response;
  },
  error => {
    console.error('响应错误:', error);
    return Promise.reject(error);
  }
);

class UserService {
  getCurrentUser() {
    return axiosInstance.get(`${API_URL}/me`, { 
      headers: AuthService.getAuthHeader() 
    });
  }
  
  updateCurrentUser(userDetails) {
    return axiosInstance.put(`${API_URL}/me`, userDetails, { 
      headers: AuthService.getAuthHeader() 
    });
  }

  getUserById(id) {
    return axiosInstance.get(`${API_URL}/${id}`, { 
      headers: AuthService.getAuthHeader() 
    });
  }

  updateUser(id, userDetails) {
    return axiosInstance.put(`${API_URL}/${id}`, userDetails, { 
      headers: AuthService.getAuthHeader() 
    });
  }

  getAllUsers() {
    return axiosInstance.get(API_URL, { 
      headers: AuthService.getAuthHeader() 
    });
  }

  deleteUser(id) {
    return axiosInstance.delete(`${API_URL}/${id}`, {
      headers: AuthService.getAuthHeader()
    });
  }

  changeCurrentUserPassword(passwords) {
    console.log('发送密码修改请求:', passwords);
    const headers = {
      ...AuthService.getAuthHeader(),
      'Content-Type': 'application/json'
    };
    console.log('请求头:', headers);
    return axiosInstance.put(`${API_URL}/me/password`, passwords, { headers });
  }
}

const userService = new UserService();
export default userService; 