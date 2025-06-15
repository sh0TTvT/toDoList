import React from 'react';
import { Navigate } from 'react-router-dom';
import AuthService from '../services/AuthService';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = AuthService.isAuthenticated();
  
  if (!isAuthenticated) {
    // 重定向到登录页面
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default ProtectedRoute; 