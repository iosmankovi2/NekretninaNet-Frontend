import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import Header from '../components/Header';

// Hardkodirani podaci za ovu iteraciju
const hardcodedOglasi = [
  { id: 1, naziv: 'Lijep stan u centru', cijena: 150000, lokacija: 'Sarajevo', kvadratura: 60, tipGrijanja: 'Centralno', godinaIzgradnje: 2005 },
  { id: 2, naziv: 'Kuća s velikim dvorištem', cijena: 350000, lokacija: 'Banja Luka', kvadratura: 180, tipGrijanja: 'Plin', godinaIzgradnje: 1998 },
  { id: 3, naziv: 'Stan u novogradnji', cijena: 110000, lokacija: 'Sarajevo', kvadratura: 45, tipGrijanja: 'Struja', godinaIzgradnje: 2023 },
  { id: 4, naziv: 'Poslovni prostor', cijena: 200000, lokacija: 'Mostar', kvadratura: 100, tipGrijanja: 'Centralno', godinaIzgradnje: 2015 },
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
    <Container className="mt-4">
      <h1 className="mb-4">Objavljeni Oglasi</h1>
      <Row>
        <Col md={3}>
          <Card className="p-3 shadow-sm mb-4">
            <h5 className="mb-3">Filteri za Oglase</h5>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Lokacija</Form.Label>
                <Form.Control 
                  type="text" 
                  name="lokacija" 
                  value={filteri.lokacija} 
                  onChange={handleFilterChange} 
                  placeholder="Npr. Sarajevo"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Minimalna Cijena (€)</Form.Label>
                <Form.Control 
                  type="number" 
                  name="minCijena" 
                  value={filteri.minCijena} 
                  onChange={handleFilterChange} 
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Maksimalna Cijena (€)</Form.Label>
                <Form.Control 
                  type="number" 
                  name="maxCijena" 
                  value={filteri.maxCijena} 
                  onChange={handleFilterChange} 
                />
              </Form.Group>
              <Button variant="primary" className="me-2 w-100 mb-2" onClick={applyFilters}>
                Primijeni Filter
              </Button>
              <Button variant="outline-secondary" className="w-100" onClick={resetFilters}>
                Poništi Filter
              </Button>
            </Form>
          </Card>
        </Col>

        <Col md={9}>
          <Row>
            {oglasi.length > 0 ? oglasi.map(oglas => (
              <Col md={4} className="mb-4" key={oglas.id}>
                <Card className="shadow-sm h-100">
                  <Card.Body>
                    <Card.Title>{oglas.naziv}</Card.Title>
                    <Card.Subtitle className="mb-2 text-muted">{oglas.lokacija}</Card.Subtitle>
                    <Card.Text>
                      <p>
                        <strong>Cijena:</strong> {oglas.cijena.toLocaleString()} € <br />
                        <strong>Kvadratura:</strong> {oglas.kvadratura} m² <br />
                        <strong>Grijanje:</strong> {oglas.tipGrijanja}
                      </p>
                    </Card.Text>
                    <Button variant="info" size="sm" className="w-100">
                      Pregledaj detalje
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            )) : (
                <Col>
                    <Card className="p-4 text-center">
                        <p>Nema oglasa koji odgovaraju odabranim filterima.</p>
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