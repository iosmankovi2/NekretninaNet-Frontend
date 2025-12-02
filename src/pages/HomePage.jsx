import React from 'react';
import { Container, Nav, Navbar } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <>
      <Navbar bg="light" expand="lg">
        <Container>
          <Navbar.Brand as={Link} to="/">NekretninaNet</Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            {/* Navigacija */}
            <Nav className="ms-auto">
              <Nav.Link as={Link} to="/login">Log In</Nav.Link>
              <Nav.Link as={Link} to="/oglasi">Oglasi</Nav.Link>
              <Nav.Link as={Link} to="/registration">Registration</Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container className="mt-5">
        <h1>Dobrodošli na NekretninaNet</h1>
        <p className="lead">
          Informacioni sistem za umrežavanje korisnika i efikasno upravljanje ponudom i potražnjom na tržištu nekretnina.
        </p>
        <hr />
        <h4>O aplikaciji:</h4>
        <p>
          Naš primarni cilj je olakšati komunikaciju između vlasnika, agenata i potencijalnih kupaca ili zakupaca, pružajući centralizirano objavljivanje, pregled i pretraživanje podataka o nekretninama.
        </p>
      </Container>
    </>
  );
}

export default HomePage;