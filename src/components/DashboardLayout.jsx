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
        // P-0 (padding 0) je ključan za layout
        <Container fluid className="p-0"> 
            <Row className="flex-nowrap" style={{ minHeight: '100vh' }}>
                
                {/* SIDEBAR: tamna tema za kontrast i profesionalnost */}
                <Col md={3} className="bg-dark p-4 text-light shadow-lg" style={{ minHeight: '100vh', maxWidth: '280px', flex: '0 0 280px' }}>
                    
                    <h3 className="mb-4 text-warning fw-bold">NekretninaNet</h3>
                    <h5 className="text-light opacity-75">{getRoleTitle(role)}</h5>
                    <hr className="text-light" />

                    <Nav className="flex-column">
                        {/* ... Navigacioni linkovi ... */}
                        {getNavItems(role).map(item => (
                            <Nav.Link 
                                key={item.path} 
                                as={Link} 
                                to={item.path} 
                                className={`mb-2 text-light ${location.pathname + location.search === item.path ? 'bg-secondary rounded' : ''} transition`}
                            >
                                {item.name}
                            </Nav.Link>
                        ))}
                    </Nav>

                    <div style={{ position: 'absolute', bottom: '20px', width: '240px' }}>
                        <Button 
                            variant="outline-warning" // Kontrastno dugme za tamnu pozadinu
                            className="w-100 fw-bold" 
                            onClick={handleLogout}
                        >
                            Log Out
                        </Button>
                    </div>
                </Col>

                {/* GLAVNI SADRŽAJ */}
                <Col md={9} className="p-4 bg-light">
                    <div className="page-header">
                        <h1 className="display-6">{getRoleTitle(role)} Kontrolna ploča</h1>
                    </div>
                    
                    {children}
                </Col>
            </Row>
        </Container>
    );
}

export default DashboardLayout;