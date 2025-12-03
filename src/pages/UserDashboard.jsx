import React from 'react';
import { Card, Button, Tabs, Tab, Row, Col } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout'; // Uvoz layouta
import { useLocation } from 'react-router-dom';


const UserDashboard = () => {
    // Koristimo useLocation da bismo znali koja je aktivna kartica iz URL-a
    const location = useLocation();
    const activeTab = new URLSearchParams(location.search).get('tab') || 'oglasi'; 

    return (
        <DashboardLayout role="USER"> {/* Koristimo Layout */}

            <Tabs activeKey={activeTab} id="user-dashboard-tabs" className="mb-3 shadow-sm">
                
                <Tab eventKey="oglasi" title="Upravljanje Oglasima">
                    <Card className="p-4 shadow-sm">
                        <h4>Moji Oglasi: Kreiraj, Ažuriraj, Obriši</h4>
                        {/* ... sadržaj ... */}
                    </Card>
                </Tab>

                <Tab eventKey="racun" title="Moj Račun">
                    <Card className="p-4 shadow-sm">
                        <h4>Ažuriranje ili Brisanje Korisničkog računa</h4>
                        <Row className="mt-3">
                            <Col><Button variant="warning" className="w-100">Ažuriraj Profil</Button></Col>
                            <Col><Button variant="outline-danger" className="w-100">Obriši Račun</Button></Col>
                        </Row>
                    </Card>
                </Tab>

                <Tab eventKey="upiti" title="Slanje Upita">
                    <Card className="p-4 shadow-sm">
                        <h4>Upiti (za podršku i oglasima)</h4>
                        {/* ... sadržaj ... */}
                    </Card>
                </Tab>
                
                <Tab eventKey="recenzije" title="Moje Recenzije">
                    <Card className="p-4 shadow-sm">
                        <h4>Ostavljanje Recenzija</h4>
                        {/* ... sadržaj ... */}
                    </Card>
                </Tab>

            </Tabs>
        </DashboardLayout>
    );
};

export default UserDashboard;