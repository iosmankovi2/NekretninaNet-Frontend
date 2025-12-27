import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Button, Form, Card } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import api from '../api/api';

function HomePage() {
  const navigate = useNavigate();

const [search, setSearch] = useState({
    location: '',
    minPrice: '',
    maxPrice: '',
  });

 

  /* ================= QUICK SEARCH ================= */
  const handleChange = (e) => {
    setSearch({ ...search, [e.target.name]: e.target.value });
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();
    
    if (search.location) params.append('location', search.location);
    if (search.minPrice) params.append('minPrice', search.minPrice);
    if (search.maxPrice) params.append('maxPrice', search.maxPrice);

    navigate(`/oglasi?${params.toString()}`);
  };

  return (
    <>
      <Header />

      {/* ================= HERO ================= */}
      <div
        className="text-white d-flex align-items-center"
        style={{
          height: '500px',
          backgroundImage:
            'url(https://skynekretnine.ba/wp-content/uploads/2017/10/viber_slika_2024-01-17_15-22-32-770-1024x576.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundColor: 'rgba(0,0,0,0.4)',
          backgroundBlendMode: 'overlay',
        }}
      >
        <Container>
          <Row className="justify-content-center">
            <Col md={10} className="text-center">
              <h1 className="display-4 fw-bold mb-3">
                Pronađite dom iz snova
              </h1>
              <p className="lead mb-5">
                Najveća ponuda nekretnina u Bosni i Hercegovini
              </p>

              <Card className="p-4 shadow-lg border-0 bg-white rounded-4">
                <Form onSubmit={handleQuickSearch}>
                  <Row className="align-items-center">
                    <Col md={4} className="mb-3 mb-md-0">
                      <Form.Control
                        name="location"
                        placeholder="Lokacija"
                        className="rounded-pill"
                        onChange={handleChange}
                      />
                    </Col>

                    <Col md={3} className="mb-3 mb-md-0">
                      <Form.Select
                        name="minPrice"
                        className="rounded-pill"
                        onChange={handleChange}
                        value={search.minPrice}
                      >
                        <option value="">Min. cijena</option>
                        <option value="50000">od 50,000 KM</option>
                        <option value="100000">od 100,000 KM</option>
                        <option value="150000">od 150,000 KM</option>
                      </Form.Select>
                    </Col>

                    <Col md={3} className="mb-3 mb-md-0">
                      <Form.Select
                        name="maxPrice"
                        className="rounded-pill"
                        onChange={handleChange}
                      >
                        <option value="">Max. cijena</option>
                        <option value="100000">do 100,000 KM</option>
                        <option value="200000">do 200,000 KM</option>
                        <option value="500000">do 500,000 KM</option>
                      </Form.Select>
                    </Col>

                    <Col md={2}>
                      <Button
                        variant="primary"
                        type="submit"
                        className="w-100 rounded-pill fw-bold"
                      >
                        Traži
                      </Button>
                    </Col>
                  </Row>
                </Form>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

    
    </>
  );
}

export default HomePage;
