import { useState } from 'react';

function LoginSignup({ setUser, setToken }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'user' });
  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const endpoint = isLogin ? '/login' : '/signup';
    const response = await fetch(`http://localhost:4000${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    const data = await response.json();
    if (data.token) {
      localStorage.setItem('calmly-token', data.token);
      localStorage.setItem('calmly-user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setMessage(isLogin ? 'Welcome back.' : 'Account created successfully.');
    } else {
      setMessage(data.error || 'Unable to authenticate');
    }
  };

  return (
    <main className="page">
      <section className="form-card">
        <div className="toggle-row">
          <button type="button" className={!isLogin ? 'secondary' : ''} onClick={() => setIsLogin(true)}>Login</button>
          <button type="button" className={isLogin ? 'secondary' : ''} onClick={() => setIsLogin(false)}>Sign up</button>
        </div>
        <form onSubmit={handleSubmit} className="stacked-form">
          {!isLogin ? <input name="username" placeholder="Full name" onChange={handleChange} required /> : null}
          <input name="email" type="email" placeholder="Email" onChange={handleChange} required />
          <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
          {!isLogin ? (
            <select name="role" onChange={handleChange} value={form.role}>
              <option value="user">User</option>
              <option value="therapist">Therapist</option>
              <option value="admin">Admin</option>
            </select>
          ) : null}
          <button type="submit">{isLogin ? 'Login' : 'Create account'}</button>
        </form>
        {message ? <p className="message">{message}</p> : null}
      </section>
    </main>
  );
}

export default LoginSignup;
