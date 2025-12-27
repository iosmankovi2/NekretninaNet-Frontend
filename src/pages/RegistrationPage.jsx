import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Card } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';

/* ===== REGEX (ISTI KAO BACKEND) ===== */
const nameRegex = /^[A-Za-zČĆŽŠĐčćžšđ -]+$/;
const usernameRegex = /^[A-Za-z0-9._]{4,15}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\d{3}-\d{3}-\d{3}$/;

function RegistrationPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem('role');
    const isAuthenticated = localStorage.getItem('isAuthenticated');

    if (isAuthenticated === 'true' && role) {
      if (role === 'ADMIN') navigate('/admin/dashboard');
      else if (role === 'SUPPORT') navigate('/support/dashboard');
      else navigate('/user/dashboard');
    }
  }, [navigate]);

  const [formData, setFormData] = useState({
    ime: '',
    prezime: '',
    username: '',
    email: '',
    adresa: '',
    kontaktBroj: '',
    password: ''
  });

  const [errors, setErrors] = useState({});

  /* ===== VALIDACIJA ===== */
  const validate = () => {
    const newErrors = {};

    // First name
    if (!formData.ime.trim())
      newErrors.ime = 'First name cannot be blank';
    else if (!nameRegex.test(formData.ime))
      newErrors.ime = 'Only letters, spaces and - allowed';
    else if (formData.ime.length > 50)
      newErrors.ime = 'Max 50 characters';

    // Last name
    if (!formData.prezime.trim())
      newErrors.prezime = 'Last name cannot be blank';
    else if (!nameRegex.test(formData.prezime))
      newErrors.prezime = 'Only letters, spaces and - allowed';
    else if (formData.prezime.length > 50)
      newErrors.prezime = 'Max 50 characters';

    // Username
    if (!formData.username.trim())
      newErrors.username = 'Username cannot be blank';
    else if (!usernameRegex.test(formData.username))
      newErrors.username = '4–15 chars, letters, numbers, . and _';

    // Email
    if (!formData.email.trim())
      newErrors.email = 'Email cannot be blank';
    else if (!emailRegex.test(formData.email))
      newErrors.email = 'Email must be valid';
    else if (formData.email.length > 50)
      newErrors.email = 'Max 50 characters';

    // Address
    if (formData.adresa.length > 100)
      newErrors.adresa = 'Max 100 characters';

    // Phone number
    if (formData.kontaktBroj && !phoneRegex.test(formData.kontaktBroj))
      newErrors.kontaktBroj = 'Format: XXX-XXX-XXX';

    // Password
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,}$/;
    if (!passwordRegex.test(formData.password)) {
      newErrors.password = 'Password must be at least 12 characters long and contain uppercase, lowercase letters and a number.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const registerDto = {
      firstName: formData.ime,
      lastName: formData.prezime,
      username: formData.username,
      email: formData.email,
      //address: formData.adresa,
      //phoneNumber: formData.kontaktBroj,
      address: formData.adresa.trim() === "" ? null : formData.adresa, // Šalje null ako je prazno
      phoneNumber: formData.kontaktBroj.trim() === "" ? null : formData.kontaktBroj, // Šalje null ako je prazno
      password: formData.password
    };

    try {
  
      await api.post('/auth/register', registerDto);
      navigate('/login');
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      setErrors({ api: serverMessage });
      //setErrors({ api: 'Registration failed. Please try again.' });
    }
  };

  return (
    <Container className="d-flex justify-content-center mt-4 mb-4">
      <Card style={{ maxWidth: '600px' }} className="p-4 shadow-lg w-100">
        <h3 className="text-center mb-4">Registration</h3>

        <Form onSubmit={handleSubmit} noValidate>

          {/* FIRST NAME */}
          <Form.Group className="mb-3" controlId="ime">
            <Form.Label>First Name</Form.Label>
            <Form.Control
              value={formData.ime}
              onChange={handleChange}
              isInvalid={!!errors.ime}
            />
            <Form.Control.Feedback type="invalid">
              {errors.ime}
            </Form.Control.Feedback>
          </Form.Group>

          {/* LAST NAME */}
          <Form.Group className="mb-3" controlId="prezime">
            <Form.Label>Last Name</Form.Label>
            <Form.Control
              value={formData.prezime}
              onChange={handleChange}
              isInvalid={!!errors.prezime}
            />
            <Form.Control.Feedback type="invalid">
              {errors.prezime}
            </Form.Control.Feedback>
          </Form.Group>

          {/* USERNAME */}
          <Form.Group className="mb-3" controlId="username">
            <Form.Label>Username</Form.Label>
            <Form.Control
              value={formData.username}
              onChange={handleChange}
              isInvalid={!!errors.username}
            />
            <Form.Control.Feedback type="invalid">
              {errors.username}
            </Form.Control.Feedback>
          </Form.Group>

          {/* EMAIL */}
          <Form.Group className="mb-3" controlId="email">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              value={formData.email}
              onChange={handleChange}
              isInvalid={!!errors.email}
            />
            <Form.Control.Feedback type="invalid">
              {errors.email}
            </Form.Control.Feedback>
          </Form.Group>

          {/* ADDRESS */}
          <Form.Group className="mb-3" controlId="adresa">
            <Form.Label>Address</Form.Label>
            <Form.Control
              value={formData.adresa}
              onChange={handleChange}
              isInvalid={!!errors.adresa}
            />
            <Form.Control.Feedback type="invalid">
              {errors.adresa}
            </Form.Control.Feedback>
          </Form.Group>

          {/* PHONE */}
          <Form.Group className="mb-3" controlId="kontaktBroj">
            <Form.Label>Phone Number</Form.Label>
            <Form.Control
              value={formData.kontaktBroj}
              onChange={handleChange}
              isInvalid={!!errors.kontaktBroj}
            />
            <Form.Control.Feedback type="invalid">
              {errors.kontaktBroj}
            </Form.Control.Feedback>
          </Form.Group>

          {/* PASSWORD */}
          <Form.Group className="mb-4" controlId="password">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              value={formData.password}
              onChange={handleChange}
              isInvalid={!!errors.password}
            />
            <Form.Control.Feedback type="invalid">
              {errors.password}
            </Form.Control.Feedback>
          </Form.Group>

          {errors.api && (
            <div className="text-danger text-center mb-3">
              {errors.api}
            </div>
          )}

          <Button variant="success" type="submit" className="w-100">
            Register
          </Button>
        </Form>

        <div className="text-center mt-3">
          <p>Already have an account? <Link to="/login">Log in</Link></p>
          <p className="mt-2">← <Link to="/">Back to Home</Link></p>
        </div>
      </Card>
    </Container>
  );
}

export default RegistrationPage;
