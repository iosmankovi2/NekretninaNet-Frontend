import React from 'react';
import { Card, Button, Tab, Tabs, Table } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout'; // Uvoz layouta
import { useLocation } from 'react-router-dom';

// Hardkodirani podaci za Support i User korisnike
const manageableUsers = [
    { id: 1, username: 'user_mirza', name: 'Mirza Mirić', role: 'Korisnik', status: 'Aktivan' },
    { id: 2, username: 'user_lejla', name: 'Lejla Lejlić', role: 'Korisnik', status: 'Neaktivan' },
    { id: 3, username: 'support_almir', name: 'Almir Almić', role: 'Podrška', status: 'Aktivan' },
    { id: 4, username: 'user_neko', name: 'Neko Nakić', role: 'Korisnik', status: 'Aktivan' },
];

const recenzije = [
    { id: 1, nekretnina: 'Stan u Centru', komentar: 'Previše bučno.', status: 'Aktivan' },
    { id: 2, nekretnina: 'Kuća na selu', komentar: 'Fina lokacija.', status: 'Neosnovana' },
];
const zahtjevi = [
    { id: 1, korisnik: 'Marko M.', upit: 'Problem s lozinkom', status: 'Novi' },
    { id: 2, korisnik: 'Jelena J.', upit: 'Pitanje o oglasu #101', status: 'Obradjen' },
];


const SupportDashboard = () => {
    const location = useLocation();
    const activeTab = new URLSearchParams(location.search).get('tab') || 'racuni'; 
    
    // Funkcionalnost za simulaciju akcija (ažuriranje, brisanje, kreiranje)
    const handleAction = (action, userId = null) => {
        alert(`${action} akcija pokrenuta za korisnika ID: ${userId || 'Novi korisnik'}`);
        // Ovdje bi išla stvarna backend logika
    };


    return (
        <DashboardLayout role="SUPPORT"> 

            <Tabs activeKey={activeTab} id="support-dashboard-tabs" className="mb-3 shadow-sm">
                
                {/* === 1. Upravljanje računima (DODANA TABELA) === */}
                <Tab eventKey="racuni" title="Upravljanje računima">
                    <Card className="p-4 shadow-sm">
                        <h4>Upravljanje korisničkim računima (Korisnici i Podrška)</h4>
                        <p>Prikaz tabele korisničkih računa. Grafički omogućeno **Kreiranje, Ažuriranje i Brisanje**.</p>

                        <Table striped bordered hover responsive className="mt-3">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Korisničko ime</th>
                                    <th>Ime i Prezime</th>
                                    <th>Uloga</th>
                                    <th>Status</th>
                                    <th>Akcije</th>
                                </tr>
                            </thead>
                            <tbody>
                                {manageableUsers.map(user => (
                                    <tr key={user.id}>
                                        <td>{user.id}</td>
                                        <td>{user.username}</td>
                                        <td>{user.name}</td>
                                        <td>{user.role}</td>
                                        <td><span className={`badge ${user.status === 'Aktivan' ? 'bg-success' : 'bg-secondary'}`}>{user.status}</span></td>
                                        <td>
                                            <Button variant="warning" size="sm" className="me-2" onClick={() => handleAction('Ažuriraj', user.id)}>Ažuriraj</Button>
                                            <Button variant="danger" size="sm" onClick={() => handleAction('Obriši', user.id)}>Obriši</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>

                        <Button variant="success" className="mt-3 w-auto" onClick={() => handleAction('Kreiraj')}>
                            + Kreiraj novi korisnički račun
                        </Button>
                    </Card>
                </Tab>

                {/* === 2. Upravljanje recenzijama === */}
                <Tab eventKey="recenzije" title="Upravljanje recenzijama">
                    <Card className="p-4 shadow-sm">
                        <h4>Pregled i brisanje recenzija (Hardkodirano)</h4>
                        <Table striped bordered hover responsive className='mt-3'>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nekretnina</th>
                                    <th>Komentar</th>
                                    <th>Status</th>
                                    <th>Akcije</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recenzije.map(recenzija => (
                                    <tr key={recenzija.id}>
                                        <td>{recenzija.id}</td>
                                        <td>{recenzija.nekretnina}</td>
                                        <td>{recenzija.komentar}</td>
                                        <td><span className='badge bg-info'>{recenzija.status}</span></td>
                                        <td><Button variant="danger" size="sm">Obriši/Blokiraj</Button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card>
                </Tab>

                {/* === 3. Obrada zahtjeva === */}
                <Tab eventKey="zahtjevi" title="Obrada zahtjeva">
                    <Card className="p-4 shadow-sm">
                        <h4>Obrada zahtjeva za podršku (Hardkodirano)</h4>
                        <Table striped bordered hover responsive className='mt-3'>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Korisnik</th>
                                    <th>Upit</th>
                                    <th>Status</th>
                                    <th>Akcije</th>
                                </tr>
                            </thead>
                            <tbody>
                                {zahtjevi.map(zahtjev => (
                                    <tr key={zahtjev.id}>
                                        <td>{zahtjev.id}</td>
                                        <td>{zahtjev.korisnik}</td>
                                        <td>{zahtjev.upit}</td>
                                        <td><span className={`badge ${zahtjev.status === 'Novi' ? 'bg-warning' : 'bg-success'}`}>{zahtjev.status}</span></td>
                                        <td><Button variant="primary" size="sm">Pregledaj/Završi</Button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card>
                </Tab>
            </Tabs>

        </DashboardLayout>
    );
};

export default SupportDashboard;