import React, { useState } from 'react';
import { Container, Form, Button, Card } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api'; // ✅ axios instance

function RegistrationPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    ime: '',
    prezime: '',
    username: '',
    email: '',
    adresa: '',
    kontaktBroj: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 🔁 MAPIRANJE na backend DTO
    const registerDto = {
      firstName: formData.ime,
      lastName: formData.prezime,
      username: formData.username,
      email: formData.email,
      address: formData.adresa,
      phoneNumber: formData.kontaktBroj,
      password: formData.password
    };

    try {
      await api.post('/auth/register', registerDto);

      alert('Registration successful! You can now log in.');
      navigate('/login');

    } catch (error) {
      console.error('Registration error:', error);
      alert(
        error.response?.data?.message ||
        'Registration failed. Please try again.'
      );
    }
  };

  return (
    <Container className="d-flex justify-content-center mt-4 mb-4">
      <Card style={{ maxWidth: '600px' }} className="p-4 shadow-lg w-100">
        <h3 className="text-center mb-4">Registration</h3>

        <Form onSubmit={handleSubmit}>

          <Form.Group className="mb-3" controlId="ime">
            <Form.Label>First Name</Form.Label>
            <Form.Control value={formData.ime} onChange={handleChange} required />
          </Form.Group>

          <Form.Group className="mb-3" controlId="prezime">
            <Form.Label>Last Name</Form.Label>
            <Form.Control value={formData.prezime} onChange={handleChange} required />
          </Form.Group>

          <Form.Group className="mb-3" controlId="username">
            <Form.Label>Username</Form.Label>
            <Form.Control value={formData.username} onChange={handleChange} required />
          </Form.Group>

          <Form.Group className="mb-3" controlId="email">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" value={formData.email} onChange={handleChange} required />
          </Form.Group>

          <Form.Group className="mb-3" controlId="adresa">
            <Form.Label>Address</Form.Label>
            <Form.Control value={formData.adresa} onChange={handleChange} />
          </Form.Group>

          <Form.Group className="mb-3" controlId="kontaktBroj">
            <Form.Label>Phone Number</Form.Label>
            <Form.Control value={formData.kontaktBroj} onChange={handleChange} />
          </Form.Group>

          <Form.Group className="mb-4" controlId="password">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Button variant="success" type="submit" className="w-100">
            Register
          </Button>
        </Form>

        <div className="text-center mt-3">
          <p>Already have an account? <Link to="/login">Log in</Link></p>
        </div>
      </Card>
    </Container>
  );
}

export default RegistrationPage;
