import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import api from '../api/api';

const CreateRealEstatePage = ({ show, onClose, onCreated, userId }) => {
  const [form, setForm] = useState({
    title: '',
    price: '',
    location: '',
    area: '',
    yearBuilt: '',
    description: '',
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        title: form.title,
        location: form.location,
        price: Number(form.price),
        area: Number(form.area),
        yearBuilt: Number(form.yearBuilt),
        description: form.description,
        userId // ⬅️ samo ako backend NE uzima iz tokena
      };

      await api.post('/real-estates', payload);

      onCreated(); // refresh "My Ads"
      onClose();   // zatvori modal
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message ||
        'Failed to create real estate ad'
      );
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Create Real Estate Ad</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Title</Form.Label>
            <Form.Control name="title" onChange={handleChange} />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Location</Form.Label>
            <Form.Control name="location" onChange={handleChange} />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Price</Form.Label>
            <Form.Control type="number" name="price" onChange={handleChange} />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Area (m²)</Form.Label>
            <Form.Control type="number" name="area" onChange={handleChange} />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Year Built</Form.Label>
            <Form.Control type="number" name="yearBuilt" onChange={handleChange} />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control as="textarea" rows={3} name="description" onChange={handleChange} />
          </Form.Group>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSubmit}>
          Create & Publish
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CreateRealEstatePage;
