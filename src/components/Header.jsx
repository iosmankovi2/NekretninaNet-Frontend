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
        <Navbar bg="light" expand="lg" className="shadow-sm">
            <Container>
                <Navbar.Brand as={Link} to="/">
                    **NekretninaNet**
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto">
                        
                        {/* JAVNE RUTE */}
                        <Nav.Link as={Link} to="/oglasi">
                            Oglasi
                        </Nav.Link>
                        
                        {/* AKCIJE ZA GOSTE */}
                        {!isUserLoggedIn && (
                            <>
                                <Nav.Link as={Link} to="/login">
                                    Log In
                                </Nav.Link>
                                <Nav.Link as={Link} to="/registration">
                                    Registration
                                </Nav.Link>
                            </>
                        )}
                        
                        {/* AKCIJE ZA PRIJAVLJENE KORISNIKE */}
                        {isUserLoggedIn && dashboardPath && (
                             <Nav.Link as={Link} to={dashboardPath}>
                                Dashboard
                             </Nav.Link>
                        )}

                        {isUserLoggedIn && (
                            <Button 
                                variant="outline-danger" 
                                size="sm" 
                                className="ms-2"
                                onClick={handleLogout}
                            >
                                Log Out
                            </Button>
                        )}
                        
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}

export default Header;