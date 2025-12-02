import React, { useState } from 'react';
import { Container, Form, Button, Card } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';

function LogInPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(`Pokušaj prijave: Korisničko ime: ${username}, Lozinka: ${password}`);
    
    // NAPOMENA: U ovoj iteraciji ne implementiramo stvarnu logiku, 
    // samo simuliramo redirekciju na DashboardPage.
    // U stvarnoj aplikaciji, ovdje bi bila provjera uloge (Admin, Podrška, Registrovani)
    // i shodno tome redirekcija. Trenutno, simuliramo uspješnu prijavu:

    navigate('/user/dashboard'); 
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <Card style={{ width: '25rem' }} className="p-4 shadow-lg">
        <h3 className="text-center mb-4">Prijava (Log In)</h3>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="formBasicUsername">
            <Form.Label>Korisničko ime</Form.Label>
            <Form.Control 
              type="text" 
              placeholder="Unesite korisničko ime" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="formBasicPassword">
            <Form.Label>Lozinka</Form.Label>
            <Form.Control 
              type="password" 
              placeholder="Lozinka" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </Form.Group>

          <Button variant="primary" type="submit" className="w-100">
            Prijavi se
          </Button>
        </Form>
        <div className="text-center mt-3">
          <p>Niste registrovani? <Link to="/registration">Registrujte se ovdje!</Link></p>
        </div>
      </Card>
    </Container>
  );
}

export default LogInPage;