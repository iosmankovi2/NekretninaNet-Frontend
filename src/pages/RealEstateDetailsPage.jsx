import React, { useEffect, useState } from 'react';
import {
  Container,
  Card,
  Button,
  Badge,
  Modal,
  Form,
  ListGroup,
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';

const RealEstateDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ad, setAd] = useState(null);
  const [inquiries, setInquiries] = useState([]);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({});

  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [answer, setAnswer] = useState('');

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    loadAd();
    loadInquiries();
  }, [id]);

  const loadAd = async () => {
    try {
      const res = await api.get(`/real-estates/${id}`);
      setAd(res.data);
      setEditData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadInquiries = async () => {
    try {
      const res = await api.get(`/user/real-estate-queries/${id}`);
      setInquiries(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!ad) {
    return <p className="text-center mt-5">Ad not found.</p>;
  }

  /* ================= EDIT ================= */
  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleSaveEdit = async () => {
    try {
      await api.patch(`/real-estates/${ad.id}`, {
        title: editData.title,
        location: editData.location,
        price: editData.price,
        area: editData.area,
        yearBuilt: editData.yearBuilt,
        description: editData.description,
      });

      setShowEditModal(false);
      loadAd();
    } catch (err) {
      alert('Failed to update ad');
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this ad?')) return;

    try {
      await api.delete(`/real-estates/${ad.id}`);
      navigate('/user/dashboard?tab=ads');
    } catch (err) {
      alert('Failed to delete ad');
    }
  };

  /* ================= ANSWER INQUIRY ================= */
  const handleAnswerSubmit = async () => {
    try {
      await api.patch(`/user/real-estate-queries/${selectedInquiry.id}`, {
        response: answer,
      });

      setSelectedInquiry(null);
      setAnswer('');
      loadInquiries();
    } catch (err) {
      alert('Failed to send answer');
    }
  };

  const sortedInquiries = [...inquiries].sort(
    (a, b) => new Date(b.queryDate) - new Date(a.queryDate)
  );

  return (
    <Container className="my-5">

      {/* ================= DETAILS ================= */}
      <Card className="p-4 shadow-sm mb-4">
        <h3>{ad.title}</h3>
        <p className="text-muted">{ad.location}</p>

        <hr />

        <p><strong>Price:</strong> {ad.price} KM</p>
        <p><strong>Area:</strong> {ad.area} m²</p>
        <p><strong>Year Built:</strong> {ad.yearBuilt}</p>
        <p><strong>Description:</strong> {ad.description}</p>

        <p>
          <strong>Status:</strong>{' '}
          <Badge bg={ad.status === 'ACTIVE' ? 'success' : 'secondary'}>
            {ad.status}
          </Badge>
        </p>

        <div className="d-flex gap-2 mt-3">
          <Button variant="warning" onClick={() => setShowEditModal(true)}>
            Edit
          </Button>

          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Card>

      {/* ================= REVIEWS ================= */}
      <Card className="p-4 shadow-sm mb-4">
        <h5>Reviews</h5>
        <p className="text-muted">Reviews are displayed on listing page.</p>
      </Card>

      {/* ================= INQUIRIES ================= */}
      <Card className="p-4 shadow-sm">
        <h5>Inquiries</h5>

        {sortedInquiries.length === 0 ? (
          <p className="text-muted">No inquiries.</p>
        ) : (
          <ListGroup variant="flush">
            {sortedInquiries.map(inquiry => (
              <ListGroup.Item
                key={inquiry.id}
                action
                onClick={() => setSelectedInquiry(inquiry)}
                className="d-flex justify-content-between"
              >
                <span>{inquiry.question}</span>
                <Badge bg={inquiry.response ? 'success' : 'warning'}>
                  {inquiry.response ? 'Answered' : 'Pending'}
                </Badge>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
      </Card>

      {/* ================= EDIT MODAL ================= */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Real Estate</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form>
            {['title', 'location', 'price', 'area', 'yearBuilt'].map(field => (
              <Form.Group className="mb-3" key={field}>
                <Form.Label>{field}</Form.Label>
                <Form.Control
                  name={field}
                  value={editData[field] || ''}
                  onChange={handleEditChange}
                />
              </Form.Group>
            ))}

            <Form.Group>
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={editData.description || ''}
                onChange={handleEditChange}
              />
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveEdit}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ================= ANSWER MODAL ================= */}
      <Modal show={!!selectedInquiry} onHide={() => setSelectedInquiry(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Answer Inquiry</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <p><strong>Question:</strong> {selectedInquiry?.question}</p>

          <Form.Control
            as="textarea"
            rows={3}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setSelectedInquiry(null)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAnswerSubmit}>
            Send Answer
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default RealEstateDetailsPage;
