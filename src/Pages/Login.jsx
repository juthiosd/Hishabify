import React, { useState } from 'react';
import { auth } from '../firebase/config';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/dashboard'); 
    } catch (err) {
      setError("The email or password is incorrect!");
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh', 
      width: '100vw',
      backgroundColor: '#f5f3ff',
      margin: 0,
      padding: '20px',
      boxSizing: 'border-box'
    }}>
      <div style={{ 
        padding: '2.5rem', 
        backgroundColor: 'white', 
        boxShadow: '0 10px 25px rgba(124, 58, 237, 0.1)', 
        borderRadius: '20px', 
        width: '100%',
        maxWidth: '400px', 
        textAlign: 'center',
        boxSizing: 'border-box'
      }}>
        <h1 style={{ 
          fontSize: '32px', 
          fontWeight: '800', 
          color: '#7c3aed', 
          marginBottom: '10px',
          marginTop: 0 
        }}>
          Hishabify <span style={{color: '#a78bfa', fontSize: '20px'}}>Pro</span>
        </h1>
        <p style={{ color: '#64748b', marginBottom: '25px', fontSize: '14px' }}>Welcome back! Please login to your account.</p>
        
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ textAlign: 'left' }}>
            <input 
              type="email" 
              placeholder="Email Address"
              style={{ 
                width: '100%', 
                padding: '14px', 
                border: '1px solid #ddd6fe', 
                borderRadius: '12px', 
                outlineColor: '#7c3aed',
                fontSize: '16px',
                boxSizing: 'border-box'
              }}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div style={{ textAlign: 'left' }}>
            <input 
              type="password" 
              placeholder="Password"
              style={{ 
                width: '100%', 
                padding: '14px', 
                border: '1px solid #ddd6fe', 
                borderRadius: '12px', 
                outlineColor: '#7c3aed',
                fontSize: '16px',
                boxSizing: 'border-box'
              }}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div style={{ 
              backgroundColor: '#fef2f2', 
              color: '#ef4444', 
              padding: '10px', 
              borderRadius: '8px', 
              fontSize: '13px',
              border: '1px solid #fee2e2'
            }}>
              {error}
            </div>
          )}
          
          <button 
            type="submit" 
            style={{ 
              width: '100%', 
              backgroundColor: '#7c3aed', 
              color: 'white', 
              padding: '14px', 
              borderRadius: '12px', 
              fontWeight: 'bold', 
              border: 'none', 
              cursor: 'pointer', 
              marginTop: '10px',
              fontSize: '16px',
              transition: '0.3s',
              boxShadow: '0 4px 12px rgba(124, 58, 237, 0.2)'
            }}
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;