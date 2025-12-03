import React from 'react';
import { Container, Row, Col, Button, Form, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import Header from '../components/Header';

// Hardkodirani podaci za demo, slični podacima iz OglasiPage
const hardcodedOglasi = [
    { id: 1, naziv: 'Lijep stan u centru', cijena: 150000, lokacija: 'Sarajevo', kvadratura: 60, slika: 'https://via.placeholder.com/400x250?text=Sarajevo+Stan' },
    { id: 2, naziv: 'Kuća s velikim dvorištem', cijena: 350000, lokacija: 'Banja Luka', kvadratura: 180, slika: 'https://via.placeholder.com/400x250?text=Banja+Luka+Kuca' },
    { id: 3, naziv: 'Stan u novogradnji', cijena: 110000, lokacija: 'Sarajevo', kvadratura: 45, slika: 'https://via.placeholder.com/400x250?text=Stan+Novogradnja' },
];

function HomePage() {
   
    const handleQuickSearch = (e) => {
        e.preventDefault();
    
        console.log('Brza pretraga pokrenuta...');
    };

    return (
        <>
            <Header /> 
            <div 
                className="text-white d-flex align-items-center" 
                style={{ 
                    height: '500px', 
                    backgroundImage: 'url(https://skynekretnine.ba/wp-content/uploads/2017/10/viber_slika_2024-01-17_15-22-32-770-1024x576.jpg)', 
                    backgroundSize: 'cover', 
                    backgroundPosition: 'center',
                    backgroundColor: 'rgba(0, 0, 0, 0.4)', 
                    backgroundBlendMode: 'overlay'
                }}
            >
                <Container>
                    <Row className="justify-content-center">
                        <Col md={10} className="text-center">
                            <h1 className="display-4 fw-bold mb-3">Pronađite dom iz snova</h1>
                            <p className="lead mb-5">Najveća ponuda stanova, kuća i poslovnih prostora u Bosni i Hercegovini.</p>

                            
                            <Card className="p-4 shadow-lg border-0 bg-white rounded-4">
                                <Form onSubmit={handleQuickSearch}>
                                    <Row className="align-items-center">
                                        <Col md={4} className="mb-3 mb-md-0">
                                            <Form.Control 
                                                type="text" 
                                                placeholder="Lokacija (npr. Sarajevo)" 
                                                className="rounded-pill"
                                            />
                                        </Col>
                                        <Col md={3} className="mb-3 mb-md-0">
                                            <Form.Select className="rounded-pill">
                                                <option>Tip nekretnine</option>
                                                <option value="stan">Stan</option>
                                                <option value="kuca">Kuća</option>
                                                <option value="poslovni">Poslovni prostor</option>
                                            </Form.Select>
                                        </Col>
                                        <Col md={3} className="mb-3 mb-md-0">
                                            <Form.Select className="rounded-pill">
                                                <option>Max. cijena</option>
                                                <option value="100000">do 100,000 €</option>
                                                <option value="200000">do 200,000 €</option>
                                                <option value="500000">do 500,000 €</option>
                                            </Form.Select>
                                        </Col>
                                        <Col md={2}>
                                            <Button variant="primary" type="submit" className="w-100 rounded-pill fw-bold">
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

            <Container className="my-5 py-5">
                <h2 className="text-center mb-5 display-6 text-primary fw-light">Najnovije u ponudi</h2>
                <Row className="justify-content-center">
                    
                    {hardcodedOglasi.slice(0, 3).map(oglas => (
                        <Col md={4} className="mb-4" key={oglas.id}>
                            <Card className="shadow-custom h-100 border-0 rounded-4 overflow-hidden">
                                
                                <div className="card-img-top bg-light" style={{ height: '200px', backgroundImage: `url(${oglas.slika})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                                </div>

                                <Card.Body className="d-flex flex-column">
                                    <Card.Title className="text-primary fs-5 fw-bold mb-1">{oglas.naziv}</Card.Title>
                                    <Card.Subtitle className="mb-2 text-muted small">
                                        <i className="bi bi-geo-alt-fill me-1"></i> {oglas.lokacija}
                                    </Card.Subtitle>
                                    <hr className="my-2" />
                                    
                                    <div className="text-end mb-3">
                                        <span className="text-success fs-5 fw-bolder">{oglas.cijena.toLocaleString()} KM</span>
                                    </div>
                                    
                                    <Card.Text className="small text-muted flex-grow-1">
                                        M²: <span className="fw-bold">{oglas.kvadratura}</span>
                                    </Card.Text>

                                    <Button variant="outline-primary" size="sm" as={Link} to="/oglasi" className="w-100 mt-2 fw-bold">
                                        Detaljnije
                                    </Button>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                    
                    <Col xs={12} className="text-center mt-4">
                        <Button variant="outline-secondary" as={Link} to="/oglasi" className="btn-lg rounded-pill fw-bold">
                            Pogledaj SVE OGLASE
                        </Button>
                    </Col>
                </Row>
            </Container>
        </>
    );
}

export default HomePage;