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
    const ads = JSON.parse(localStorage.getItem('myAds')) || [];
    const foundAd = ads.find(a => a.id === Number(id));
    setAd(foundAd);
    setEditData(foundAd);

    const storedInquiries =
      JSON.parse(localStorage.getItem(`inquiries_${id}`)) || [];
    setInquiries(storedInquiries);
  }, [id]);

  if (!ad) return <p className="text-center mt-5">Ad not found.</p>;

  /* ================= EDIT ================= */
  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleSaveEdit = () => {
    const ads = JSON.parse(localStorage.getItem('myAds')) || [];
    const updatedAds = ads.map(a =>
      a.id === ad.id ? { ...a, ...editData } : a
    );

    localStorage.setItem('myAds', JSON.stringify(updatedAds));
    setAd(editData);
    setShowEditModal(false);
  };

  /* ================= ACTIVATE / DEACTIVATE ================= */
  const toggleStatus = () => {
    const newStatus = ad.status === 'PUBLISHED' ? 'DEACTIVATED' : 'PUBLISHED';

    const ads = JSON.parse(localStorage.getItem('myAds')) || [];
    const updatedAds = ads.map(a =>
      a.id === ad.id ? { ...a, status: newStatus } : a
    );

    localStorage.setItem('myAds', JSON.stringify(updatedAds));
    setAd({ ...ad, status: newStatus });
  };

  /* ================= DELETE ================= */
  const handleDelete = () => {
    const ads = JSON.parse(localStorage.getItem('myAds')) || [];
    const updated = ads.filter(a => a.id !== ad.id);
    localStorage.setItem('myAds', JSON.stringify(updated));
    navigate('/user/dashboard?tab=ads');
  };

  /* ================= INQUIRIES ================= */
  const handleAnswerSubmit = () => {
    const updated = inquiries.map(i =>
      i.id === selectedInquiry.id
        ? { ...i, answer, answered: true }
        : i
    );

    setInquiries(updated);
    localStorage.setItem(`inquiries_${id}`, JSON.stringify(updated));
    setSelectedInquiry(null);
    setAnswer('');
  };

  const sortedInquiries = [...inquiries].sort(
    (a, b) => b.answered - a.answered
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
          <Badge bg={ad.status === 'PUBLISHED' ? 'success' : 'secondary'}>
            {ad.status}
          </Badge>
        </p>

        <div className="d-flex gap-2 mt-3">
          <Button variant="warning" onClick={() => setShowEditModal(true)}>
            Edit
          </Button>

          <Button
            variant={ad.status === 'PUBLISHED' ? 'secondary' : 'success'}
            onClick={toggleStatus}
          >
            {ad.status === 'PUBLISHED' ? 'Deactivate' : 'Activate'}
          </Button>

          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Card>

      {/* ================= REVIEWS ================= */}
      <Card className="p-4 shadow-sm mb-4">
        <h5>Reviews</h5>
        <p className="text-muted">No reviews available.</p>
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
                className={`d-flex justify-content-between ${
                  inquiry.answered ? '' : 'bg-light'
                }`}
              >
                <span>{inquiry.question}</span>
                <Badge bg={inquiry.answered ? 'success' : 'warning'}>
                  {inquiry.answered ? 'Answered' : 'Unanswered'}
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
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                name="title"
                value={editData.title || ''}
                onChange={handleEditChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Location</Form.Label>
              <Form.Control
                name="location"
                value={editData.location || ''}
                onChange={handleEditChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Price</Form.Label>
              <Form.Control
                type="number"
                name="price"
                value={editData.price || ''}
                onChange={handleEditChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Area (m²)</Form.Label>
              <Form.Control
                type="number"
                name="area"
                value={editData.area || ''}
                onChange={handleEditChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Year Built</Form.Label>
              <Form.Control
                type="number"
                name="yearBuilt"
                value={editData.yearBuilt || ''}
                onChange={handleEditChange}
              />
            </Form.Group>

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
      <Modal
        show={!!selectedInquiry}
        onHide={() => setSelectedInquiry(null)}
        centered
      >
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
