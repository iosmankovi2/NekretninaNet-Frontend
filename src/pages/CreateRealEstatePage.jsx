import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';

const CreateRealEstateModal = ({ show, onClose, onCreated }) => {
  const [form, setForm] = useState({
    title: '',
    price: '',
    location: '',
    area: '',
    yearBuilt: '',
    description: '',
  });

  const handleChange = e =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = () => {
    const newAd = {
      id: Date.now(), // fake ID
      ...form,
      price: Number(form.price),
      area: Number(form.area),
      yearBuilt: Number(form.yearBuilt),
      publishDate: new Date().toISOString().split('T')[0],
      status: 'PUBLISHED',
    };

    const existingAds = JSON.parse(localStorage.getItem('myAds')) || [];
    localStorage.setItem('myAds', JSON.stringify([...existingAds, newAd]));

    onCreated();   // zatvori modal
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Create Real Estate Ad</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form>
          {[
            ['title', 'Title'],
            ['location', 'Location'],
            ['price', 'Price'],
            ['area', 'Area (m²)'],
            ['yearBuilt', 'Year Built'],
          ].map(([name, label]) => (
            <Form.Group className="mb-3" key={name}>
              <Form.Label>{label}</Form.Label>
              <Form.Control name={name} onChange={handleChange} />
            </Form.Group>
          ))}

          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control as="textarea" name="description" onChange={handleChange} />
          </Form.Group>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSubmit}>
          Create & Publish
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CreateRealEstateModal;
