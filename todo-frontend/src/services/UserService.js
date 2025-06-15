import axios from 'axios';
import AuthService from './AuthService';

const API_URL = '/api/users';

class UserService {
  getCurrentUser() {
    return axios.get(`${API_URL}/me`, { 
      headers: AuthService.getAuthHeader() 
    });
  }
  
  updateCurrentUser(userDetails) {
    return axios.put(`${API_URL}/me`, userDetails, { 
      headers: AuthService.getAuthHeader() 
    });
  }

  getUserById(id) {
    return axios.get(`${API_URL}/${id}`, { 
      headers: AuthService.getAuthHeader() 
    });
  }

  updateUser(id, userDetails) {
    return axios.put(`${API_URL}/${id}`, userDetails, { 
      headers: AuthService.getAuthHeader() 
    });
  }

  getAllUsers() {
    return axios.get(API_URL, { 
      headers: AuthService.getAuthHeader() 
    });
  }

  deleteUser(id) {
    return axios.delete(`${API_URL}/${id}`, {
      headers: AuthService.getAuthHeader()
    });
  }

  changeCurrentUserPassword(passwords) {
    return axios.put(`${API_URL}/me/password`, passwords, {
      headers: AuthService.getAuthHeader()
    });
  }
}

export default new UserService(); 