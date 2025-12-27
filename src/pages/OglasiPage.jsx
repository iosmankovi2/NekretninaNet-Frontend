import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import Header from '../components/Header';
import api from '../api/api'; 

const OglasiPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [oglasi, setOglasi] = useState([]);
  const [filteri, setFilteri] = useState({
    lokacija: '',
    minCijena: '',
    maxCijena: '',
  });

  /* ================= INITIAL LOAD & URL SYNC ================= */
  useEffect(() => {
    // 1. Čitamo parametre iz URL-a (bilo da su došli sa Home ili iz samog filtera)
    const queryParams = new URLSearchParams(location.search);
    const loc = queryParams.get('location') || '';
    const minP = queryParams.get('minPrice') || '';
    const maxP = queryParams.get('maxPrice') || '';

    // 2. Ažuriramo polja u filteru da korisnik vidi šta je izabrao
    setFilteri({
      lokacija: loc,
      minCijena: minP,
      maxCijena: maxP
    });

    // 3. Pozivamo backend sa tim parametrima
    fetchPodatke(loc, minP, maxP);
  }, [location.search]); // Reaguje na svaku promjenu URL-a

  // JEDNA funkcija za sve pozive prema bazi
  const fetchPodatke = async (loc, minP, maxP) => {
    try {
      const res = await api.get('/real-estates', {
        params: {
          location: loc || undefined,
          minPrice: minP || undefined,
          maxPrice: maxP || undefined,
        },
      });
      setOglasi(res.data || []);
    } catch (err) {
      // Ako si popravio backend na 200 OK, ovo će rijetko bacati error, 
      // ali ostavljamo radi sigurnosti
      setOglasi([]); 
      console.error('Došlo je do greške pri dohvatanju.');
    }
  };

  /* Poziv na dugme "Primijeni filter" */
  const applyFilters = () => {
    const params = new URLSearchParams();
    if (filteri.lokacija) params.append('location', filteri.lokacija);
    if (filteri.minCijena) params.append('minPrice', filteri.minCijena);
    if (filteri.maxCijena) params.append('maxPrice', filteri.maxCijena);
    
    // Samo promijenimo URL. useEffect iznad će to detektovati i uraditi ostalo.
    navigate(`/oglasi?${params.toString()}`);
  };

  const handleFilterChange = (e) => {
    setFilteri({ ...filteri, [e.target.name]: e.target.value });
  };

  /* Poziv na dugme "Poništi filter" */
  const resetFilters = () => {
    setFilteri({ lokacija: '', minCijena: '', maxCijena: '' });
    navigate('/oglasi'); // Vraća na čistu rutu bez parametara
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
                        backgroundImage: `url(${oglas.imageUrl || '/no-image.jpg'})`,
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
