import React from 'react';
import { Card, Button, Tab, Tabs, Table } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout'; // Uvoz layouta
import { useLocation } from 'react-router-dom';

const SupportDashboard = () => {
    // Koristimo useLocation da bismo znali koja je aktivna kartica iz URL-a
    const location = useLocation();
    const activeTab = new URLSearchParams(location.search).get('tab') || 'racuni'; 
    
    // ... podaci za recenzije i zahtjeve ostaju isti ...
    const recenzije = [
        { id: 1, nekretnina: 'Stan u Centru', komentar: 'Previše bučno.', status: 'Aktivan' },
        { id: 2, nekretnina: 'Kuća na selu', komentar: 'Fina lokacija.', status: 'Neosnovana' },
    ];
    const zahtjevi = [
        { id: 1, korisnik: 'Marko M.', upit: 'Problem s lozinkom', status: 'Novi' },
        { id: 2, korisnik: 'Jelena J.', upit: 'Pitanje o oglasu #101', status: 'Obradjen' },
    ];


    return (
        <DashboardLayout role="SUPPORT"> {/* Koristimo Layout */}

            <Tabs activeKey={activeTab} id="support-dashboard-tabs" className="mb-3 shadow-sm">
                
                {/* Napomena: Upravljanje računima */}
                <Tab eventKey="racuni" title="Upravljanje računima">
                    <Card className="p-4 shadow-sm">
                        <h4>Upravljanje korisničkim računima (osim administratorskih)</h4>
                        {/* ... sadržaj ... */}
                    </Card>
                </Tab>

                {/* Upravljanje recenzijama */}
                <Tab eventKey="recenzije" title="Upravljanje recenzijama">
                    <Card className="p-4 shadow-sm">
                        <h4>Pregled i brisanje recenzija</h4>
                        <Table striped bordered hover responsive>{/* ...tabela recenzija... */}</Table>
                    </Card>
                </Tab>

                {/* Obrada zahtjeva */}
                <Tab eventKey="zahtjevi" title="Obrada zahtjeva">
                    <Card className="p-4 shadow-sm">
                        <h4>Obrada zahtjeva za podršku</h4>
                        <Table striped bordered hover responsive>{/* ...tabela zahtjeva... */}</Table>
                    </Card>
                </Tab>
            </Tabs>

        </DashboardLayout>
    );
};

export default SupportDashboard;