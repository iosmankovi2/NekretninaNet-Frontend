import React from 'react';
import { Container, Row, Col, Card, Button, Tabs, Tab } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        console.log('User Logout...');
        navigate('/login');
    };

    return (
        <Container fluid className="p-4">
            <Row className="mb-4 align-items-center border-bottom pb-3">
                <Col><h2>Korisnički Dashboard (Registrovani korisnik)</h2></Col>
                <Col className="text-end">
                    <Button variant="danger" onClick={handleLogout}>
                        Log Out
                    </Button>
                </Col>
            </Row>

            <Tabs defaultActiveKey="oglasi" id="user-dashboard-tabs" className="mb-3 shadow-sm">
                
                <Tab eventKey="oglasi" title="Upravljanje Oglasima">
                    <Card className="p-4 shadow-sm">
                        <h4>Moji Oglasi: Kreiraj, Ažuriraj, Obriši</h4>
                        <p>Ovdje se prikazuje lista oglasa koje je ovaj registrovani korisnik objavio.</p>
                        <Button variant="primary" className="mt-2 w-auto">
                            + Kreiraj novi Oglas
                        </Button>
                        {/* Ovdje bi išla tabela oglasa korisnika */}
                    </Card>
                </Tab>

                <Tab eventKey="racun" title="Moj Račun">
                    <Card className="p-4 shadow-sm">
                        <h4>Ažuriranje ili Brisanje Korisničkog računa</h4>
                        <p>Funkcionalnost za promjenu ličnih podataka (Ime, Prezime, Adresa, Kontakt...) i opcija za brisanje računa.</p>
                        <Row className="mt-3">
                            <Col><Button variant="warning" className="w-100">Ažuriraj Profil</Button></Col>
                            <Col><Button variant="outline-danger" className="w-100">Obriši Račun</Button></Col>
                        </Row>
                    </Card>
                </Tab>

                <Tab eventKey="upiti" title="Slanje Upita">
                    <Card className="p-4 shadow-sm">
                        <h4>Upiti (za podršku i oglasima)</h4>
                        <p>Ovdje korisnik može poslati upit za podršku ili pregledati svoje upite poslane drugim korisnicima o njihovim oglasima.</p>
                        <Button variant="info" className="mt-2 w-auto">
                            Pošalji Upit Podršci
                        </Button>
                    </Card>
                </Tab>
                
                <Tab eventKey="recenzije" title="Moje Recenzije">
                    <Card className="p-4 shadow-sm">
                        <h4>Ostavljanje Recenzija</h4>
                        <p>Pregled recenzija koje je korisnik ostavio, s mogućnošću izmjene ili brisanja.</p>
                    </Card>
                </Tab>

            </Tabs>
        </Container>
    );
};

export default UserDashboard;