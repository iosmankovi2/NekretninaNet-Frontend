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

const usernameRegex = /^[A-Za-z0-9._]{4,15}$/;

function LogInPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem('role');
    const isAuthenticated = localStorage.getItem('isAuthenticated');

    if (isAuthenticated === 'true' && role) {
      // Preusmeri korisnika tamo gde pripada
      if (role === 'ADMIN') navigate('/admin/dashboard');
      else if (role === 'SUPPORT') navigate('/support/dashboard');
      else navigate('/user/dashboard');
    }
  }, [navigate]);

  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (!usernameRegex.test(formData.username)) {
      newErrors.username =
        '4-15 characters, letters, numbers, dot and underscore only';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  if (!validate()) return;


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
    setGlobalError('Invalid username or password.');
  }
};

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <Card style={{ width: '25rem' }} className="p-4 shadow-lg">
        <h3 className="text-center mb-4">Login</h3>

        {globalError && <Alert variant="danger">{globalError}</Alert>}

        <Form onSubmit={handleSubmit} noValidate>
          <Form.Group className="mb-3">
            <Form.Label>Username</Form.Label>
            <Form.Control
              name="username"
              value={formData.username}
              onChange={handleChange}
              isInvalid={!!errors.username}
            />
            <Form.Control.Feedback type="invalid">
              {errors.username}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Password</Form.Label>
            <InputGroup>
              <Form.Control
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                isInvalid={!!errors.password}
              />
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip>
                    {showPassword ? 'Hide password' : 'Show password'}
                  </Tooltip>
                }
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

          <Button type="submit" className="w-100">
            Log in
          </Button>
        </Form>

        <div className="text-center mt-3">
          <p>
            Don’t have an account? <Link to="/registration">Register here</Link>
          </p>
          <p>← <Link to="/">Back to Home</Link></p>
        </div>
      </Card>
    </Container>
  );
}

export default LogInPage;
