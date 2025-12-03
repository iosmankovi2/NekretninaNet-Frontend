import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import Header from '../components/Header';

// Hardkodirani podaci za ovu iteraciju
const hardcodedOglasi = [
  { id: 1, naziv: 'Lijep stan u centru', cijena: 150000, lokacija: 'Sarajevo', kvadratura: 60, tipGrijanja: 'Centralno', godinaIzgradnje: 2005, tip: 'Stan', slika: 'https://via.placeholder.com/400x250?text=Sarajevo+Stan' },
  { id: 2, naziv: 'Kuća s velikim dvorištem', cijena: 350000, lokacija: 'Banja Luka', kvadratura: 180, tipGrijanja: 'Plin', godinaIzgradnje: 1998, tip: 'Kuća', slika: 'https://via.placeholder.com/400x250?text=Banja+Luka+Kuca' },
  { id: 3, naziv: 'Stan u novogradnji', cijena: 110000, lokacija: 'Sarajevo', kvadratura: 45, tipGrijanja: 'Struja', godinaIzgradnje: 2023, tip: 'Stan', slika: 'https://via.placeholder.com/400x250?text=Stan+Novogradnja' },
  { id: 4, naziv: 'Poslovni prostor', cijena: 200000, lokacija: 'Mostar', kvadratura: 100, tipGrijanja: 'Centralno', godinaIzgradnje: 2015, tip: 'Poslovni', slika: 'https://via.placeholder.com/400x250?text=Mostar+Poslovni' },
];

const OglasiPage = () => {
  const [oglasi, setOglasi] = useState(hardcodedOglasi);
  const [filteri, setFilteri] = useState({
    lokacija: '',
    minCijena: '',
    maxCijena: '',
  });

  const handleFilterChange = (e) => {
    setFilteri({ ...filteri, [e.target.name]: e.target.value });
  };

  const applyFilters = () => {
    let filtered = hardcodedOglasi.filter(oglas => {
      // Filtriranje po lokaciji
      if (filteri.lokacija && !oglas.lokacija.toLowerCase().includes(filteri.lokacija.toLowerCase())) {
        return false;
      }
      // Filtriranje po minimalnoj cijeni
      if (filteri.minCijena && oglas.cijena < parseFloat(filteri.minCijena)) {
        return false;
      }
      // Filtriranje po maksimalnoj cijeni
      if (filteri.maxCijena && oglas.cijena > parseFloat(filteri.maxCijena)) {
        return false;
      }
      return true;
    });
    setOglasi(filtered);
  };
  
  const resetFilters = () => {
      setFilteri({ lokacija: '', minCijena: '', maxCijena: '' });
      setOglasi(hardcodedOglasi);
  };


  return (
    <>
    <Header />
    <Container className="my-5">
      <h1 className="display-5 text-secondary fw-light mb-4 border-bottom pb-2">Pretraga Nekretnina</h1>
      <Row>
        
        {/* === FILTERI (LIJEVA KOLONA) === */}
        <Col md={3}>
          <Card className="p-4 shadow-lg mb-4 bg-white border-0 rounded-4">
            <h5 className="mb-3 text-primary fw-bold">Prečica za pretragu</h5>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium">Lokacija</Form.Label>
                <Form.Control 
                  type="text" 
                  name="lokacija" 
                  value={filteri.lokacija} 
                  onChange={handleFilterChange} 
                  placeholder="Grad, naselje ili ulica"
                  className="rounded-3"
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium">Minimalna Cijena (€)</Form.Label>
                <Form.Control 
                  type="number" 
                  name="minCijena" 
                  value={filteri.minCijena} 
                  onChange={handleFilterChange} 
                  className="rounded-3"
                />
              </Form.Group>
              
              <Form.Group className="mb-4">
                <Form.Label className="fw-medium">Maksimalna Cijena (€)</Form.Label>
                <Form.Control 
                  type="number" 
                  name="maxCijena" 
                  value={filteri.maxCijena} 
                  onChange={handleFilterChange} 
                  className="rounded-3"
                />
              </Form.Group>
              
              <Button variant="primary" className="w-100 mb-2 fw-bold rounded-pill" onClick={applyFilters}>
                <i className="bi bi-search me-2"></i> Primijeni Filter
              </Button>
              
              <Button variant="outline-secondary" className="w-100 rounded-pill" onClick={resetFilters}>
                Poništi Filter
              </Button>
            </Form>
          </Card>
        </Col>

        {/* === PRIKAZ OGLASA (DESNA KOLONA) === */}
        <Col md={9}>
          <Row>
            {oglasi.length > 0 ? oglasi.map(oglas => (
              <Col md={4} className="mb-4" key={oglas.id}>
                
                {/* KARTICA OGLASA */}
                <Card className="shadow-custom h-100 border-0 rounded-4 overflow-hidden">
                    
                    {/* Simulacija slike - Koristite div za fiksnu visinu kao na Top Nekretnine */}
                    <div className="card-img-top bg-light text-center d-flex align-items-center justify-content-center" style={{ height: '180px', backgroundImage: `url(${oglas.slika})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                         <span className="badge bg-warning text-dark position-absolute top-0 start-0 m-2 fw-bold">{oglas.tip}</span>
                    </div>

                  <Card.Body className="d-flex flex-column">
                    <Card.Title className="text-primary fs-5 fw-bold mb-1">{oglas.naziv}</Card.Title>
                    <Card.Subtitle className="mb-2 text-muted fw-medium small">
                        <i className="bi bi-geo-alt-fill me-1"></i> {oglas.lokacija}
                    </Card.Subtitle>
                    <hr className="my-2" />

                    {/* Istaknuta cijena */}
                    <div className="text-end mb-3">
                        <span className="text-success fs-4 fw-bolder">{oglas.cijena.toLocaleString()} KM</span>
                    </div>
                    
                    {/* Detalji */}
                    <Card.Text className="small text-muted flex-grow-1">
                        <Row className="gx-0">
                            <Col xs={6}>M²: <span className="fw-bold">{oglas.kvadratura}</span></Col>
                            <Col xs={6}>God. gradnje: <span className="fw-bold">{oglas.godinaIzgradnje}</span></Col>
                        </Row>
                        <Row className="gx-0">
                            <Col xs={12}>Grijanje: {oglas.tipGrijanja}</Col>
                        </Row>
                    </Card.Text>

                    <Button variant="outline-primary" size="sm" className="w-100 mt-2 fw-bold">
                      Pregledaj detalje
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            )) : (
                <Col>
                    <Card className="p-4 text-center border-0 shadow-custom bg-white">
                        <p className="text-muted">Nema oglasa koji odgovaraju odabranim filterima.</p>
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