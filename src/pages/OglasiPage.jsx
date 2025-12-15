import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import api from '../api/api'; 

const OglasiPage = () => {
  const navigate = useNavigate();

  const [oglasi, setOglasi] = useState([]);
  const [filteri, setFilteri] = useState({
    lokacija: '',
    minCijena: '',
    maxCijena: '',
  });

  /* ================= LOAD ALL ADS ================= */
  useEffect(() => {
    loadOglasi();
  }, []);

  const loadOglasi = async () => {
    try {
      const res = await api.get('/real-estates');
      setOglasi(res.data);
    } catch (err) {
      console.error('Failed to load real estates');
    }
  };

  /* ================= FILTER ================= */
  const handleFilterChange = (e) => {
    setFilteri({ ...filteri, [e.target.name]: e.target.value });
  };

  const applyFilters = async () => {
    try {
      const res = await api.get('/real-estates', {
        params: {
          location: filteri.lokacija || undefined,
          minPrice: filteri.minCijena || undefined,
          maxPrice: filteri.maxCijena || undefined,
        },
      });
      setOglasi(res.data);
    } catch (err) {
      console.error('Filtering failed');
    }
  };

  const resetFilters = () => {
    setFilteri({ lokacija: '', minCijena: '', maxCijena: '' });
    loadOglasi();
  };

  return (
    <>
      <Header />

      <Container className="my-5">
        <h1 className="display-5 text-secondary fw-light mb-4 border-bottom pb-2">
          Pretraga Nekretnina
        </h1>

        <Row>

          {/* ===== FILTERI ===== */}
          <Col md={3}>
            <Card className="p-4 shadow-lg mb-4 bg-white border-0 rounded-4">
              <h5 className="mb-3 text-primary fw-bold">Prečica za pretragu</h5>

              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Lokacija</Form.Label>
                  <Form.Control
                    type="text"
                    name="lokacija"
                    value={filteri.lokacija}
                    onChange={handleFilterChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Minimalna cijena</Form.Label>
                  <Form.Control
                    type="number"
                    name="minCijena"
                    value={filteri.minCijena}
                    onChange={handleFilterChange}
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Maksimalna cijena</Form.Label>
                  <Form.Control
                    type="number"
                    name="maxCijena"
                    value={filteri.maxCijena}
                    onChange={handleFilterChange}
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  className="w-100 mb-2 fw-bold rounded-pill"
                  onClick={applyFilters}
                >
                  Primijeni filter
                </Button>

                <Button
                  variant="outline-secondary"
                  className="w-100 rounded-pill"
                  onClick={resetFilters}
                >
                  Poništi filter
                </Button>
              </Form>
            </Card>
          </Col>

          {/* ===== OGLASI ===== */}
          <Col md={9}>
            <Row>
              {oglasi.length > 0 ? oglasi.map(oglas => (
                <Col md={4} className="mb-4" key={oglas.id}>
                  <Card className="h-100 border-0 shadow rounded-4 overflow-hidden">

                    <div
                      className="card-img-top"
                      style={{
                        height: '180px',
                        backgroundImage: `url(${oglas.imageUrl || 'https://via.placeholder.com/400x250'})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    />

                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="fw-bold text-primary">
                        {oglas.title}
                      </Card.Title>

                      <Card.Subtitle className="text-muted small mb-2">
                        {oglas.location}
                      </Card.Subtitle>

                      <div className="text-success fs-5 fw-bolder mb-2">
                        {oglas.price.toLocaleString()} KM
                      </div>

                      <div className="small text-muted mb-3">
                        Površina: {oglas.area} m²
                      </div>

                      <Button
                        variant="outline-primary"
                        className="mt-auto fw-bold"
                        onClick={() => navigate(`/real-estates/${oglas.id}`)}
                      >
                        Pregledaj detalje
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              )) : (
                <Col>
                  <Card className="p-4 text-center shadow-sm border-0">
                    <p className="text-muted">Nema oglasa.</p>
                  </Card>
                </Col>
              )}
            </Row>
          </Col>

        </Row>
      </Container>
    </>
  );
};

export default OglasiPage;
