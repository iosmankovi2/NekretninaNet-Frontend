import React from 'react';
import { Container, Nav, Navbar, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

function Header() {
    // NAPOMENA: U pravoj aplikaciji, ovdje bismo provjeravali da li je korisnik prijavljen
    // i na osnovu toga prikazivali Log In/Registration ili Log Out.
    const isUserLoggedIn = false; // Postavite na true za simulaciju
    const userRole = 'GUEST'; // Može biti 'ADMIN', 'SUPPORT', 'REGISTERED', 'GUEST'
    const navigate = useNavigate();

    const handleLogout = () => {
        // Logika za odjavu (brisanje tokena, itd.)
        console.log('Odjava korisnika...');
        navigate('/login');
    };

    const getDashboardLink = (role) => {
        switch (role) {
            case 'ADMIN': return '/admin/dashboard';
            case 'SUPPORT': return '/support/dashboard';
            case 'REGISTERED': return '/user/dashboard';
            default: return null;
        }
    };

    const dashboardPath = getDashboardLink(userRole);

    return (
      <Navbar bg="white" expand="lg" className="shadow-custom sticky-top">
            <Container>
                <Navbar.Brand as={Link} to="/" className="text-primary fw-bold fs-4">
                    NekretninaNet
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto align-items-center">
                        
                        {/* JAVNE RUTE */}
                        <Nav.Link as={Link} to="/oglasi" className="text-secondary fw-medium">
                            Oglasi
                        </Nav.Link>
                        
                        {/* LOG IN / REGISTRATION */}
                        {/* ... (logika za prikaz) ... */}
                        <Nav.Link as={Link} to="/login" className="me-2 fw-medium">
                            Log In
                        </Nav.Link>
                        <Nav.Link as={Link} to="/registration">
                             <Button variant="primary" size="sm" className="fw-bold">
                                Registration
                            </Button>
                        </Nav.Link>
                        
                        {/* ... (Logika za Dashboard i Log Out) ... */}
                        
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}

export default Header;