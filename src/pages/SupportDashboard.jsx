import React from 'react';
import { Container, Row, Col, Card, Button, Tab, Tabs, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const SupportDashboard = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        console.log('Support Logout...');
        navigate('/login');
    };

    // Hardkodirani podaci za Recenzije
    const recenzije = [
        { id: 1, nekretnina: 'Stan u Centru', komentar: 'Previše bučno.', status: 'Aktivan' },
        { id: 2, nekretnina: 'Kuća na selu', komentar: 'Fina lokacija.', status: 'Neosnovana' },
    ];
    
    // Hardkodirani podaci za Zahtjeve
    const zahtjevi = [
        { id: 1, korisnik: 'Marko M.', upit: 'Problem s lozinkom', status: 'Novi' },
        { id: 2, korisnik: 'Jelena J.', upit: 'Pitanje o oglasu #101', status: 'Obradjen' },
    ];


    return (
        <Container fluid className="p-4">
            <Row className="mb-4 align-items-center border-bottom pb-3">
                <Col><h2>Podrška Dashboard</h2></Col>
                <Col className="text-end">
                    <Button variant="danger" onClick={handleLogout}>
                        Log Out
                    </Button>
                </Col>
            </Row>

            <Tabs defaultActiveKey="racuni" id="support-dashboard-tabs" className="mb-3 shadow-sm">
                
                <Tab eventKey="racuni" title="Upravljanje računima">
                    <Card className="p-4 shadow-sm">
                        <h4>Upravljanje korisničkim računima</h4>
                        <p>Funkcionalnost analogna admin dashboardu, ali ograničena na *registrovanim i neregistrovanim* korisnicima.</p>
                        <Table striped bordered hover responsive>
                            {/* Tabela sa korisničkim računima (osim admina) */}
                            <thead><tr><th>ID</th><th>Korisničko ime</th><th>Status</th><th>Akcije</th></tr></thead>
                            <tbody>
                                <tr><td>201</td><td>user_mirza</td><td>Aktivan</td><td><Button size="sm">Ažuriraj/Obriši</Button></td></tr>
                                <tr><td>202</td><td>user_lejla</td><td>Deaktiviran</td><td><Button size="sm">Ažuriraj/Obriši</Button></td></tr>
                            </tbody>
                        </Table>
                    </Card>
                </Tab>

                <Tab eventKey="recenzije" title="Upravljanje recenzijama">
                    <Card className="p-4 shadow-sm">
                        <h4>Pregled i brisanje recenzija</h4>
                        <Table striped bordered hover responsive>
                            <thead><tr><th>ID</th><th>Nekretnina</th><th>Komentar</th><th>Status</th><th>Akcija</th></tr></thead>
                            <tbody>
                                {recenzije.map(r => (
                                    <tr key={r.id}>
                                        <td>{r.id}</td>
                                        <td>{r.nekretnina}</td>
                                        <td>{r.komentar}</td>
                                        <td>{r.status}</td>
                                        <td><Button variant="danger" size="sm">Obriši</Button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card>
                </Tab>

                <Tab eventKey="zahtjevi" title="Obrada zahtjeva">
                    <Card className="p-4 shadow-sm">
                        <h4>Obrada zahtjeva za podršku</h4>
                        <Table striped bordered hover responsive>
                            <thead><tr><th>ID</th><th>Korisnik</th><th>Upit</th><th>Status</th><th>Akcija</th></tr></thead>
                            <tbody>
                                {zahtjevi.map(z => (
                                    <tr key={z.id}>
                                        <td>{z.id}</td>
                                        <td>{z.korisnik}</td>
                                        <td>{z.upit}</td>
                                        <td><span className={`badge ${z.status === 'Novi' ? 'bg-info' : 'bg-success'}`}>{z.status}</span></td>
                                        <td><Button variant="primary" size="sm">Obradi</Button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card>
                </Tab>
            </Tabs>
        </Container>
    );
};

export default SupportDashboard;