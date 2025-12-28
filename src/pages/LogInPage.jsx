import React, { useState, useEffect } from 'react';
import {
  Container,
  Form,
  Button,
  Card,
  Alert,
  InputGroup,
  OverlayTrigger,
  Tooltip
} from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/api';

// Regex usklađen sa tvojim LoginRequestDto @Pattern
const usernameRegex = /^[A-Za-z0-9._]+$/;

function LogInPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem('role');
    const isAuthenticated = localStorage.getItem('isAuthenticated');

    if (isAuthenticated === 'true' && role) {
      if (role === 'ADMIN') navigate('/admin/dashboard');
      else if (role === 'SUPPORT') navigate('/support/dashboard');
      else navigate('/user/dashboard');
    }
  }, [navigate]);

  /* ================= REAL-TIME VALIDATION ================= */
  const validateField = (name, value) => {
    let error = "";

    if (name === 'username') {
      if (!value.trim()) {
        error = "Username cannot be blank";
      } else if (value.length < 4 || value.length > 15) {
        error = "Username must be between 4 and 15 characters";
      } else if (!usernameRegex.test(value)) {
        error = "Username can contain only letters, numbers, dot and underscore";
      }
    }

    if (name === 'password') {
      if (!value.trim()) {
        error = "Password cannot be blank";
      }
    }

    setErrors(prev => ({ ...prev, [name]: error }));
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Brišemo globalnu grešku čim korisnik krene ponovo da kuca
    if (globalError) setGlobalError('');
    
    // Pozivamo validaciju u realnom vremenu
    validateField(name, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Finalna provera pre slanja
    const uErr = validateField('username', formData.username);
    const pErr = validateField('password', formData.password);

    if (uErr || pErr) return;

    setLoading(true);
    try {
      await api.post('/auth/login', formData);

      localStorage.setItem('isAuthenticated', 'true');
      const meRes = await api.get('/auth/me');
      const { role, username } = meRes.data;

      if (role) {
        localStorage.setItem('role', role);
        localStorage.setItem('username', username);

        if (role === 'ADMIN') navigate('/admin/dashboard');
        else if (role === 'SUPPORT') navigate('/support/dashboard');
        else navigate('/user/dashboard');
      }
    } catch (err) {
      // Backend obično šalje 401 Unauthorized za loš login
      setGlobalError('Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <Card style={{ width: '25rem' }} className="p-4 shadow-lg border-0">
        <h3 className="text-center mb-4 fw-bold">Welcome Back</h3>

        {globalError && <Alert variant="danger" className="py-2 small">{globalError}</Alert>}

        <Form onSubmit={handleSubmit} noValidate>
          {/* USERNAME FIELD */}
          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Username</Form.Label>
            <Form.Control
              name="username"
              type="text"
              placeholder="Enter username"
              value={formData.username}
              onChange={handleChange}
              isInvalid={!!errors.username}
            />
            <Form.Control.Feedback type="invalid">
              {errors.username}
            </Form.Control.Feedback>
          </Form.Group>

          {/* PASSWORD FIELD */}
          <Form.Group className="mb-4">
            <Form.Label className="small fw-bold">Password</Form.Label>
            <InputGroup hasValidation>
              <Form.Control
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                isInvalid={!!errors.password}
              />
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip>{showPassword ? 'Hide' : 'Show'}</Tooltip>}
              >
                <Button
                  variant="outline-secondary"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                </Button>
              </OverlayTrigger>
              <Form.Control.Feedback type="invalid">
                {errors.password}
              </Form.Control.Feedback>
            </InputGroup>
          </Form.Group>

          <Button 
            type="submit" 
            className="w-100 fw-bold" 
            variant="primary"
            disabled={loading || !!errors.username || !!errors.password}
          >
            {loading ? 'Logging in...' : 'Log in'}
          </Button>
        </Form>

        <div className="text-center mt-4 small">
          <p className="mb-1 text-muted">
            Don’t have an account? <Link to="/registration" className="fw-bold">Register here</Link>
          </p>
          <p className="mb-0">
            <Link to="/" className="text-decoration-none text-secondary">← Back to Home</Link>
          </p>
        </div>
      </Card>
    </Container>
  );
}

export default LogInPage;