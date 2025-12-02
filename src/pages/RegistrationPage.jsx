import React, { useState } from 'react';
import { Container, Form, Button, Card } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

function RegistrationPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    ime: '', prezime: '', username: '', email: '', adresa: '', kontaktBroj: '', password: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Slanje podataka za registraciju:', formData);
    
    // NAPOMENA: Ovdje ide poziv endpointa na backend. 
    // Šifra se šalje kao plain text u ovoj iteraciji.
    // Nakon uspješne registracije, redirekcija na prijavu.
    alert('Uspješna registracija! Sada se možete prijaviti.');
    navigate('/login');
  };

  return (
    <Container className="d-flex justify-content-center mt-4 mb-4">
      <Card style={{ maxWidth: '600px' }} className="p-4 shadow-lg w-100">
        <h3 className="text-center mb-4">Registracija (Registration)</h3>
        <Form onSubmit={handleSubmit}>
          
          <Form.Group className="mb-3" controlId="ime">
            <Form.Label>Ime</Form.Label>
            <Form.Control type="text" value={formData.ime} onChange={handleChange} required />
          </Form.Group>

          <Form.Group className="mb-3" controlId="prezime">
            <Form.Label>Prezime</Form.Label>
            <Form.Control type="text" value={formData.prezime} onChange={handleChange} required />
          </Form.Group>
          
          <Form.Group className="mb-3" controlId="username">
            <Form.Label>Korisničko ime</Form.Label>
            <Form.Control type="text" value={formData.username} onChange={handleChange} required />
          </Form.Group>

          <Form.Group className="mb-3" controlId="email">
            <Form.Label>E-mail</Form.Label>
            <Form.Control type="email" value={formData.email} onChange={handleChange} required />
          </Form.Group>

          <Form.Group className="mb-3" controlId="adresa">
            <Form.Label>Adresa</Form.Label>
            <Form.Control type="text" value={formData.adresa} onChange={handleChange} />
          </Form.Group>

          <Form.Group className="mb-3" controlId="kontaktBroj">
            <Form.Label>Kontakt broj</Form.Label>
            <Form.Control type="text" value={formData.kontaktBroj} onChange={handleChange} />
          </Form.Group>

          <Form.Group className="mb-4" controlId="password">
            <Form.Label>Lozinka</Form.Label>
            <Form.Control 
              type="password" 
              placeholder="Unesite lozinku (Neće se šifrirati u ovoj iteraciji)" 
              value={formData.password} 
              onChange={handleChange} 
              required 
            />
          </Form.Group>

          <Button variant="success" type="submit" className="w-100">
            Registrujte se
          </Button>
        </Form>
        <div className="text-center mt-3">
            <p>Već imate račun? <Link to="/login">Prijavite se!</Link></p>
        </div>
      </Card>
    </Container>
  );
}

export default RegistrationPage;