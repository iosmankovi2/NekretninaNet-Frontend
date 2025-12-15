import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Button, Form, Card } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import api from '../api/api';

function HomePage() {
  const navigate = useNavigate();

  const [latestAds, setLatestAds] = useState([]);
  const [search, setSearch] = useState({
    location: '',
    type: '',
    maxPrice: '',
  });

  /* ================= LOAD LATEST ADS ================= */
  useEffect(() => {
    loadLatestAds();
  }, []);

  const loadLatestAds = async () => {
    try {
      const res = await api.get('/real-estates/latest');
      setLatestAds(res.data);
    } catch (err) {
      console.error('Failed to load latest real estates');
    }
  };

  /* ================= QUICK SEARCH ================= */
  const handleChange = (e) => {
    setSearch({ ...search, [e.target.name]: e.target.value });
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();
    if (search.location) params.append('location', search.location);
    if (search.type) params.append('type', search.type);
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
                        name="type"
                        className="rounded-pill"
                        onChange={handleChange}
                      >
                        <option value="">Tip nekretnine</option>
                        <option value="APARTMENT">Stan</option>
                        <option value="HOUSE">Kuća</option>
                        <option value="BUSINESS">Poslovni prostor</option>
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

      {/* ================= LATEST ADS ================= */}
      <Container className="my-5 py-5">
        <h2 className="text-center mb-5 display-6 text-primary fw-light">
          Najnovije u ponudi
        </h2>

        <Row>
          {latestAds.length > 0 ? (
            latestAds.map((oglas) => (
              <Col md={4} className="mb-4" key={oglas.id}>
                <Card className="h-100 border-0 shadow rounded-4 overflow-hidden">
                  <div
                    style={{ 
                    height: '500px', 
                    backgroundImage: 'url(https://skynekretnine.ba/wp-content/uploads/2017/10/viber_slika_2024-01-17_15-22-32-770-1024x576.jpg)', 
                    backgroundSize: 'cover', 
                    backgroundPosition: 'center',
                    backgroundColor: 'rgba(0, 0, 0, 0.4)', 
                    backgroundBlendMode: 'overlay'
                    }}
                  />

                  <Card.Body className="d-flex flex-column">
                    <Card.Title className="fw-bold text-primary">
                      {oglas.title}
                    </Card.Title>

                    <Card.Subtitle className="text-muted small mb-2">
                      {oglas.location}
                    </Card.Subtitle>

                    <div className="text-success fw-bolder mb-2">
                      {oglas.price.toLocaleString()} KM
                    </div>

                    <div className="text-muted small mb-3">
                      Površina: {oglas.area} m²
                    </div>

                    <Button
                      variant="outline-primary"
                      className="mt-auto fw-bold"
                      as={Link}
                      to={`/real-estates/${oglas.id}`}
                    >
                      Detalji
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))
          ) : (
            <p className="text-center text-muted">
              Trenutno nema oglasa.
            </p>
          )}
        </Row>

        <div className="text-center mt-4">
          <Button
            variant="outline-secondary"
            as={Link}
            to="/oglasi"
            className="btn-lg rounded-pill fw-bold"
          >
            Pogledaj sve oglase
          </Button>
        </div>
      </Container>
    </>
  );
}

export default HomePage;
