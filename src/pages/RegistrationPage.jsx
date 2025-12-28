import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Card, Alert, Row, Col } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';

/* ===== REGEX (Synced with Backend DTO) ===== */
const nameRegex = /^[A-Za-zČĆŽŠĐčćžšđ -]+$/;
const usernameRegex = /^[A-Za-z0-9._]+$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^(\d{3}-\d{3}-\d{3})?$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;

function RegistrationPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    address: '',
    phoneNumber: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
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

    switch (name) {
      case 'firstName':
      case 'lastName':
        if (!value.trim()) error = `${name === 'firstName' ? 'First' : 'Last'} name cannot be blank`;
        else if (!nameRegex.test(value)) error = "Can contain only letters, spaces, and dashes";
        else if (value.length > 50) error = "Cannot exceed 50 characters";
        break;
      
      case 'username':
        if (!value.trim()) error = "Username cannot be blank";
        else if (value.length < 4 || value.length > 15) error = "Must be between 4 and 15 characters";
        else if (!usernameRegex.test(value)) error = "Only letters, numbers, dot and underscore allowed";
        break;

      case 'email':
        if (!value.trim()) error = "Email cannot be blank";
        else if (!emailRegex.test(value)) error = "Email must be valid";
        else if (value.length > 50) error = "Email cannot exceed 50 characters";
        break;

      case 'address':
        if (value.length > 100) error = "Address cannot exceed 100 characters";
        break;

      case 'phoneNumber':
        if (value && !phoneRegex.test(value)) error = "Format must be XXX-XXX-XXX";
        break;

      case 'password':
        if (!value.trim()) error = "Password cannot be blank";
        else if (value.length < 12 || value.length > 100) error = "Password must be between 12 and 100 characters";
        else if (!passwordPattern.test(value)) error = "Must contain at least one uppercase, one lowercase letter and one number";
        break;

      default:
        break;
    }

    setErrors(prev => ({ ...prev, [name]: error, api: '' }));
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const fieldErrors = {};
    Object.keys(formData).forEach(key => {
      const err = validateField(key, formData[key]);
      if (err) fieldErrors[key] = err;
    });

    if (Object.values(fieldErrors).some(x => x !== "")) return;

    setLoading(true);
    const registerDto = {
      ...formData,
      address: formData.address.trim() === "" ? null : formData.address,
      phoneNumber: formData.phoneNumber.trim() === "" ? null : formData.phoneNumber,
    };

    try {
      await api.post('/auth/register', registerDto);
      navigate('/login');
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      setErrors(prev => ({ ...prev, api: serverMessage }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="d-flex justify-content-center mt-5 mb-5">
      <Card style={{ maxWidth: '700px' }} className="p-4 shadow-lg w-100 border-0">
        <h3 className="text-center mb-4 fw-bold">Create an Account</h3>

        {errors.api && <Alert variant="danger" className="py-2 small">{errors.api}</Alert>}

        <Form onSubmit={handleSubmit} noValidate>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold">First Name</Form.Label>
                <Form.Control
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  isInvalid={!!errors.firstName}
                />
                <Form.Control.Feedback type="invalid">{errors.firstName}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold">Last Name</Form.Label>
                <Form.Control
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  isInvalid={!!errors.lastName}
                />
                <Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Username</Form.Label>
            <Form.Control
              name="username"
              value={formData.username}
              onChange={handleChange}
              isInvalid={!!errors.username}
            />
            <Form.Control.Feedback type="invalid">{errors.username}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Email</Form.Label>
            <Form.Control
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              isInvalid={!!errors.email}
            />
            <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Address (Optional)</Form.Label>
            <Form.Control
              name="address"
              value={formData.address}
              onChange={handleChange}
              isInvalid={!!errors.address}
            />
            <Form.Control.Feedback type="invalid">{errors.address}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold">Phone Number (Optional)</Form.Label>
            <Form.Control
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              isInvalid={!!errors.phoneNumber}
            />
            <Form.Control.Feedback type="invalid">{errors.phoneNumber}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label className="small fw-bold">Password</Form.Label>
            <Form.Control
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              isInvalid={!!errors.password}
            />
            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
          </Form.Group>

          <Button 
            variant="success" 
            type="submit" 
            className="w-100 fw-bold py-2"
            disabled={loading || Object.values(errors).some(e => e !== "")}
          >
            {loading ? 'Registering...' : 'Register'}
          </Button>
        </Form>

        <div className="text-center mt-4 small">
          <p className="mb-1 text-muted">Already have an account? <Link to="/login" className="fw-bold text-success">Log in</Link></p>
          <p className="mb-0">← <Link to="/" className="text-decoration-none text-secondary">Back to Home</Link></p>
        </div>
      </Card>
    </Container>
  );
}

export default RegistrationPage;