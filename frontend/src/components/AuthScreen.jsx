import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Sparkles } from 'lucide-react';

export default function AuthScreen() {
  const { loginUser, registerUser, error, setError } = useContext(AuthContext);

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    let success = false;
    if (isLogin) {
      success = await loginUser(email, password);
    } else {
      success = await registerUser(name, email, password);
    }

    setLoading(false);
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setName('');
    setEmail('');
    setPassword('');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>
            Placement Assistant <Sparkles size={20} style={{ color: 'var(--accent)', display: 'inline', marginLeft: '4px' }} />
          </h1>
          <p>{isLogin ? 'Sign in to access your placement prep dashboard' : 'Create an account to start preparing for your interviews'}</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="name-input">Full Name</label>
              <input 
                id="name-input"
                type="text" 
                placeholder="Enter your name" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required 
              />
            </div>
          )}

          <div className="form-group" style={{ marginTop: isLogin ? '0' : '16px' }}>
            <label htmlFor="email-input">College Email Address</label>
            <input 
              id="email-input"
              type="email" 
              placeholder="e.g. student@college.edu" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group" style={{ marginTop: '16px' }}>
            <label htmlFor="password-input">Password</label>
            <input 
              id="password-input"
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            disabled={loading}
            style={{ width: '100%', marginTop: '28px' }}
          >
            {loading ? 'Processing...' : isLogin ? 'Login to Dashboard' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          {isLogin ? (
            <p>
              New candidate? <span onClick={toggleMode}>Create an account</span>
            </p>
          ) : (
            <p>
              Already registered? <span onClick={toggleMode}>Login here</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
