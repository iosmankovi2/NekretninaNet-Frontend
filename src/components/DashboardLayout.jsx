import React from 'react';
import { Container, Row, Col, Button, Nav } from 'react-bootstrap';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import api from '../api/api';

function DashboardLayout({ role, children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const getRoleTitle = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'Administrator';
      case 'SUPPORT':
        return 'Support';
      case 'USER':
        return 'Registered User';
      default:
        return 'Dashboard';
    }
  };

  const handleLogout = async () => {
    try {
    
      await api.post('/auth/logout');
    } 
    catch (error) {
      console.error("Server logout error:", error);
    } 
    finally {
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('role');
      localStorage.removeItem('username');
      localStorage.clear();
      navigate('/login');
    }
  };

  const getNavItems = (role) => {
    if (role === 'ADMIN') {
      return [
        { path: '/admin/dashboard', name: 'User Management' },
        { path: '/admin/dashboard?tab=logs', name: 'Administrator Logs' },
      ];
    }

    if (role === 'SUPPORT') {
      return [
        { path: '/support/dashboard?tab=accounts', name: 'Account Management' },
        { path: '/support/dashboard?tab=reviews', name: 'Review Management' },
        { path: '/support/dashboard?tab=requests', name: 'Request Handling' },
      ];
    }

    if (role === 'USER') {
      return [
        { path: '/user/dashboard?tab=ads', name: 'My Ads' },
        { path: '/user/dashboard?tab=account', name: 'My Account' },
        { path: '/user/dashboard?tab=requests', name: 'Requests & Support' },
      ];
    }

    return [];
  };

  return (
    <Container fluid className="p-0">
      <Row className="flex-nowrap" style={{ minHeight: '100vh' }}>

        {/* ===== SIDEBAR ===== */}
        <Col
          md={3}
          className="bg-white p-4 text-dark shadow-sm"
          style={{ minHeight: '100vh', maxWidth: '280px', flex: '0 0 280px' }}
        >
          <h3 className="mb-2 text-primary fw-bolder">
            NekretninaNet
          </h3>

          <p
            className="text-muted small mb-4 border-bottom pb-2"
            style={{ marginTop: '50px' }}
          >
            {getRoleTitle(role)}
          </p>

          <Nav className="flex-column">
            {getNavItems(role).map(item => (
              <Nav.Link
                key={item.path}
                as={Link}
                to={item.path}
                className={`mb-2 text-dark px-3 py-2 rounded ${
                  location.pathname + location.search === item.path
                    ? 'bg-primary text-white fw-bold'
                    : 'hover-bg-light'
                }`}
              >
                {item.name}
              </Nav.Link>
            ))}
          </Nav>

          <hr /> 
<Nav.Link as={Link} to="/" className="text-muted small px-3 py-2">
    ← Back to Home Page
</Nav.Link>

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

        {/* ===== MAIN CONTENT ===== */}
        <Col md={9} className="p-5 bg-light">
          <div className="page-header border-bottom mb-4 pb-2">
            <h1 className="display-5 text-primary fw-light">
              {getRoleTitle(role)} Dashboard
            </h1>
          </div>

          {children}
        </Col>
      </Row>
    </Container>
  );
}

export default DashboardLayout;
