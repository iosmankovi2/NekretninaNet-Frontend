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

const RealEstateDetailsWithInteractionsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  /* ===== MOCK LOGGED USER ===== */
  const loggedUser = {
    id: 2,
    name: 'Regular User',
  };

  const [ad, setAd] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({});

  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [answer, setAnswer] = useState('');

  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [newInquiry, setNewInquiry] = useState('');

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [newReview, setNewReview] = useState('');

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    const ads = JSON.parse(localStorage.getItem('myAds')) || [];
    const foundAd = ads.find(a => a.id === Number(id));

    setAd(foundAd);
    setEditData(foundAd);

    const storedInquiries =
      JSON.parse(localStorage.getItem(`inquiries_${id}`)) || [];
    setInquiries(storedInquiries);

    const storedReviews =
      JSON.parse(localStorage.getItem(`reviews_${id}`)) || [];
    setReviews(storedReviews);
  }, [id]);

  if (!ad) return <p className="text-center mt-5">Ad not found.</p>;

  const isOwner = ad.ownerId === loggedUser.id;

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

  const handleSendInquiry = () => {
    const inquiry = {
      id: Date.now(),
      question: newInquiry,
      answered: false,
      answer: null,
      userId: loggedUser.id,
    };

    const updated = [...inquiries, inquiry];
    setInquiries(updated);
    localStorage.setItem(`inquiries_${id}`, JSON.stringify(updated));
    setShowInquiryModal(false);
    setNewInquiry('');
  };

  const sortedInquiries = [...inquiries].sort(
    (a, b) => b.answered - a.answered
  );

  /* ================= REVIEWS ================= */
  const handleAddReview = () => {
    const review = {
      id: Date.now(),
      text: newReview,
      user: loggedUser.name,
    };

    const updated = [...reviews, review];
    setReviews(updated);
    localStorage.setItem(`reviews_${id}`, JSON.stringify(updated));
    setShowReviewModal(false);
    setNewReview('');
  };

  return (
    <Container className="my-5">

      {/* ================= DETAILS ================= */}
      <Card className="p-4 shadow-sm mb-4">
        <h3>{ad.title}</h3>
        <p className="text-muted">{ad.location}</p>

        <p><strong>Price:</strong> {ad.price} KM</p>
        <p><strong>Area:</strong> {ad.area} m²</p>
        <p><strong>Description:</strong> {ad.description}</p>

        <Badge bg={ad.status === 'PUBLISHED' ? 'success' : 'secondary'}>
          {ad.status}
        </Badge>

        {isOwner && (
          <div className="d-flex gap-2 mt-3">
            <Button variant="warning" onClick={() => setShowEditModal(true)}>
              Edit
            </Button>
            <Button onClick={toggleStatus}>
              {ad.status === 'PUBLISHED' ? 'Deactivate' : 'Activate'}
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        )}

        {!isOwner && (
          <div className="d-flex gap-2 mt-3">
            <Button onClick={() => setShowInquiryModal(true)}>
              Send Inquiry
            </Button>
            <Button variant="outline-primary" onClick={() => setShowReviewModal(true)}>
              Leave Review
            </Button>
          </div>
        )}
      </Card>

      {/* ================= REVIEWS ================= */}
      <Card className="p-4 shadow-sm mb-4">
        <h5>Reviews</h5>

        {reviews.length === 0 ? (
          <p className="text-muted">No reviews yet.</p>
        ) : (
          <ListGroup>
            {reviews.map(r => (
              <ListGroup.Item key={r.id}>
                <strong>{r.user}:</strong> {r.text}
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
      </Card>

      {/* ================= INQUIRIES (OWNER ONLY) ================= */}
      {isOwner && (
        <Card className="p-4 shadow-sm">
          <h5>Inquiries</h5>

          <ListGroup>
            {sortedInquiries.map(inquiry => (
              <ListGroup.Item
                key={inquiry.id}
                action
                onClick={() => setSelectedInquiry(inquiry)}
                className="d-flex justify-content-between"
              >
                {inquiry.question}
                <Badge bg={inquiry.answered ? 'success' : 'warning'}>
                  {inquiry.answered ? 'Answered' : 'Pending'}
                </Badge>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </Card>
      )}

      {/* ================= MODALS ================= */}

      {/* SEND INQUIRY */}
      <Modal show={showInquiryModal} onHide={() => setShowInquiryModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Send Inquiry</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Control
            as="textarea"
            rows={3}
            value={newInquiry}
            onChange={(e) => setNewInquiry(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={handleSendInquiry}>Send</Button>
        </Modal.Footer>
      </Modal>

      {/* ADD REVIEW */}
      <Modal show={showReviewModal} onHide={() => setShowReviewModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Leave Review</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Control
            as="textarea"
            rows={3}
            value={newReview}
            onChange={(e) => setNewReview(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={handleAddReview}>Submit</Button>
        </Modal.Footer>
      </Modal>

      {/* ANSWER INQUIRY */}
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
          <Button onClick={handleAnswerSubmit}>Send Answer</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default RealEstateDetailsWithInteractionsPage;
