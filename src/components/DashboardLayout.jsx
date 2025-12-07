import React from 'react';
import { Container, Row, Col, Button, Nav } from 'react-bootstrap';
import { useNavigate, Link, useLocation } from 'react-router-dom';

function DashboardLayout({ role, children }) {
    const navigate = useNavigate();
    const location = useLocation(); 
    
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
        <Container fluid className="p-0"> 
            <Row className="flex-nowrap" style={{ minHeight: '100vh' }}>
                
              
                <Col md={3} className="bg-white p-4 text-dark shadow-sm" style={{ minHeight: '100vh', maxWidth: '280px', flex: '0 0 280px' }}>
                    
                  
                    <h3 className="mb-2 text-primary fw-bolder">NekretninaNet</h3> 
                  
                    <p className="text-muted small mb-4 border-bottom pb-2">
                        {getRoleTitle(role)}
                    </p>

                    <Nav className="flex-column">
                        {getNavItems(role).map(item => (
                            <Nav.Link 
                                key={item.path} 
                                as={Link} 
                                to={item.path} 
                                
                                className={`mb-2 text-dark px-3 py-2 rounded ${location.pathname + location.search === item.path ? 'bg-primary text-white fw-bold' : 'hover-bg-light'}`}
                                
                            >
                                {item.name}
                            </Nav.Link>
                        ))}
                    </Nav>

                    <div style={{ position: 'absolute', bottom: '20px', width: '240px' }}>
                        <Button 
                           
                            variant="primary" 
                            className="w-100 fw-bold rounded-pill" 
                            onClick={handleLogout}
                        >
                            Log Out
                        </Button>
                    </div>
                </Col>

                {/* GLAVNI SADRŽAJ */}
                <Col md={9} className="p-5 bg-light"> 
                    <div className="page-header border-bottom mb-4 pb-2"> 
                        <h1 className="display-5 text-primary fw-light">{getRoleTitle(role)} kontrolna ploča</h1> 
                    </div>
                    
                    {children}
                </Col>
            </Row>
        </Container>
    );
}

export default DashboardLayout;