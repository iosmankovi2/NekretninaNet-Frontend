import React from 'react';
import { Container, Row, Col, Button, Nav } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';

function DashboardLayout({ role, children }) {
    const navigate = useNavigate();
    
    // Određivanje prikaza ovisno o ulozi
    const getRoleTitle = (role) => {
        switch (role) {
            case 'ADMIN': return 'Administrator';
            case 'SUPPORT': return 'Podrška';
            case 'USER': return 'Registrovani Korisnik';
            default: return 'Dashboard';
        }
    };

    const handleLogout = () => {
        
        console.log(`${role} Logout...`);
        navigate('/login');
    };

   
    const getNavItems = (role) => {
        if (role === 'ADMIN') {
            return [
                { path: '/admin/dashboard', name: 'Upravljanje korisnicima' },
                
            ];
        } else if (role === 'SUPPORT') {
            return [
                { path: '/support/dashboard?tab=racuni', name: 'Upravljanje računima' },
                { path: '/support/dashboard?tab=recenzije', name: 'Upravljanje recenzijama' },
                { path: '/support/dashboard?tab=zahtjevi', name: 'Obrada zahtjeva' },
            ];
        } else if (role === 'USER') {
            return [
                { path: '/user/dashboard?tab=oglasi', name: 'Moji oglasi' },
                { path: '/user/dashboard?tab=racun', name: 'Moj račun' },
                { path: '/user/dashboard?tab=upiti', name: 'Moji upiti' },
            ];
        }
        return [];
    };

    return (
        <Container fluid style={{ minHeight: '100vh' }}>
            <Row>
                {/* Bočna navigacija (Sidebar) */}
                <Col md={3} className="bg-light p-4 border-end">
                    <h3 className="mb-4 text-primary">NekretninaNet</h3>
                    <h5 className="text-secondary">{getRoleTitle(role)}</h5>
                    <hr />

                    <Nav className="flex-column">
                        {getNavItems(role).map(item => (
                            <Nav.Link 
                                key={item.path} 
                                as={Link} 
                                to={item.path} 
                                className="mb-2"
                            >
                                {item.name}
                            </Nav.Link>
                        ))}
                    </Nav>

                    <div className="mt-5 pt-5">
                        <Button 
                            variant="danger" 
                            className="w-100" 
                            onClick={handleLogout}
                        >
                            Log Out
                        </Button>
                    </div>
                </Col>


                <Col md={9} className="p-4">
                    <Row className="mb-4 border-bottom pb-3">
                        <Col>
                            <h1>{getRoleTitle(role)} Dashboard</h1>
                        </Col>
                    </Row>
                    
                    
                    {children}
                </Col>
            </Row>
        </Container>
    );
}

export default DashboardLayout;