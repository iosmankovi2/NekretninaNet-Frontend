import React from 'react';
import { Container, Nav, Navbar, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

function Header() {
    // NAPOMENA: U pravoj aplikaciji, ovdje bismo provjeravali da li je korisnik prijavljen
    const isUserLoggedIn = false; 
    const userRole = 'GUEST'; 
    const navigate = useNavigate();

    const handleLogout = () => {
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

 
    const authControls = isUserLoggedIn ? (
        <>
            {userRole !== 'GUEST' && (
                <Nav.Link as={Link} to={getDashboardLink(userRole)} className="text-dark me-2 fw-medium">
                    Dashboard
                </Nav.Link>
            )}
            <Button variant="outline-primary" size="sm" className="fw-bold" onClick={handleLogout}>
                Log Out
            </Button>
        </>
    ) : (
        <>
            <Nav.Link as={Link} to="/login" className="me-2 text-dark fw-medium">
                Log In
            </Nav.Link>
            <Nav.Link as={Link} to="/registration">
                 <Button variant="primary" size="sm" className="fw-bold rounded-pill px-3">
                    Registration
                 </Button>
            </Nav.Link>
        </>
    );

    return (
       
        <Navbar bg="white" expand="lg" className="border-bottom sticky-top">
            <Container>
                <Navbar.Brand as={Link} to="/" className="text-primary fw-bold fs-4">
                    NekretninaNet
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto align-items-center">

                        <Nav.Link as={Link} to="/" className="text-dark fw-medium me-3">
    Home
</Nav.Link>
                        
                        <Nav.Link as={Link} to="/oglasi" className="text-dark fw-medium me-3">
                            Oglasi
                        </Nav.Link>
                        
                       
                        {authControls}

                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}

export default Header;