import React from 'react';
import { Container, Nav, Navbar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
function HomePage() {

  return (
    <>
      <Header />
      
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