import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ full_name: '', username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { loginUser, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Register - Web Tech Studio';
    if (user) navigate('/');
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: null });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const res = await register(form);
      const { token, role, id, username, full_name, created_at, updated_at } = res.data.data;
      loginUser({ id, username, full_name, role, created_at, updated_at }, token);
      navigate('/');
    } catch (err) {
      if (err.response?.status === 400) {
        setErrors(err.response.data.errors || {});
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow">
            <div className="card-header bg-primary text-white text-center py-3">
              <h4 className="mb-0"><i className="bi bi-person-plus me-2"></i>Create Account</h4>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Full Name</label>
                  <input
                    type="text"
                    name="full_name"
                    className={`form-control ${errors.full_name ? 'is-invalid' : ''}`}
                    value={form.full_name}
                    onChange={handleChange}
                    placeholder="Full Name"
                  />
                  {errors.full_name && <div className="invalid-feedback">{errors.full_name[0]}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Username</label>
                  <input
                    type="text"
                    name="username"
                    className={`form-control ${errors.username ? 'is-invalid' : ''}`}
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Username"
                  />
                  {errors.username && <div className="invalid-feedback">{errors.username[0]}</div>}
                  {/* <div className="form-text">Alphanumeric, dot (.) and underscore (_) only. Min 3 chars.</div> */}
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold">Password</label>
                  <input
                    type="password"
                    name="password"
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Password"
                  />
                  {errors.password && <div className="invalid-feedback">{errors.password[0]}</div>}
                </div>
                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={loading}
                >
                  {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
                  Register
                </button>
              </form>
              <div className="text-center mt-3">
                Already have an account? <Link to="/login">Login here</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
