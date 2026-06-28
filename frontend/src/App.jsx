import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import TodoList from './components/TodoList';
import TodoForm from './components/TodoForm';
import './App.css';

function App() {
  const { isAuthenticated, user, logout } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="app">
        <div className="auth-container">
          <h1>Todo App</h1>
          {showRegister ? (
            <>
              <Register onSuccess={() => setShowRegister(false)} />
              <p className="switch-link">
                Already have an account?{' '}
                <button onClick={() => setShowRegister(false)}>Login</button>
              </p>
            </>
          ) : (
            <>
              <Login />
              <p className="switch-link">
                Don't have an account?{' '}
                <button onClick={() => setShowRegister(true)}>Register</button>
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <div className="header">
          <h1>Todo App</h1>
          <div className="user-info">
            <span>Welcome, {user?.username}</span>
            <button className="btn btn-logout" onClick={logout}>Logout</button>
          </div>
        </div>
        <TodoForm />
        <TodoList />
      </div>
    </div>
  );
}

export default App;
