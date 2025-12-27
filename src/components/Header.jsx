import React, { useState, useEffect } from 'react';
import { Container, Nav, Navbar, Button } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/api';

function Header() {
    // NAPOMENA: U pravoj aplikaciji, ovdje bismo provjeravali da li je korisnik prijavljen
    //const isUserLoggedIn = false; 
    //const userRole = 'GUEST'; 
    //const navigate = useNavigate();

    const navigate = useNavigate();
    const location = useLocation(); // Prati promenu stranice kako bi osvežio Header

    // Stanja koja čitaju iz localStorage
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
    const [userRole, setUserRole] = useState('GUEST');

    useEffect(() => {
        const auth = localStorage.getItem('isAuthenticated') === 'true';
        const role = localStorage.getItem('role') || 'GUEST';
        
        setIsUserLoggedIn(auth);
        setUserRole(role);
    }, [location]);

    const handleLogout = async () => {
        //console.log('Odjava korisnika...');
        //navigate('/login');

        try {
            // Opciono: pozovi backend logout ako je potrebno obrisati sesiju/cookie
            await api.post('/auth/logout');
        } catch (err) {
            console.error("Logout error", err);
        } finally {
            // Čišćenje lokalnih podataka
            localStorage.clear();
            setIsUserLoggedIn(false);
            setUserRole('GUEST');
            navigate('/login');
        }
    };

    const getDashboardLink = (role) => {
        switch (role) {
            case 'ADMIN': return '/admin/dashboard';
            case 'SUPPORT': return '/support/dashboard';
            case 'REGISTERED': return '/user/dashboard';
            default: return '/';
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