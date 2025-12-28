import React, { useEffect, useState } from 'react';
import { Container, Card, Button, Badge, Modal, Form, ListGroup, Row, Col } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';

const RealEstateDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Regex Patterns
  const titleRegex = /^[A-Za-z0-9 čćžšđČĆŽŠĐ]+$/;
  const generalRegex = /^[A-Za-z0-9 .,!?\-()čćžšđČĆŽŠĐ\n\r]*$/;

  // Auth and Data State
  const role = localStorage.getItem('role'); 
  const [isOwner, setIsOwner] = useState(false);
  const [ad, setAd] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [inquiries, setInquiries] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Errors State
  const [errors, setErrors] = useState({
    edit: {},
    review: null,
    inquiry: null,
    answer: null
  });

  // Modals and Forms State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({});
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [answer, setAnswer] = useState('');
  const [userQuestion, setUserQuestion] = useState('');
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [userReview, setUserReview] = useState(null);

  useEffect(() => {
    const currentUsername = localStorage.getItem('username');
    const existingReview = reviews.find(r => r.username === currentUsername);
    if (existingReview) {
        setUserReview(existingReview);
        setReviewData({ rating: existingReview.rating, comment: existingReview.comment });
    }
  }, [reviews]);

  /* ================= REVIEWS HANDLING ================= */
  const handleReviewChange = (e) => {
    const val = e.target.value;
    setReviewData({ ...reviewData, comment: val });
    
    let errorMsg = null;
    if (val && !generalRegex.test(val)) errorMsg = "Invalid characters detected.";
    if (val.length > 100) errorMsg = "Comment too long (max 100).";
    
    setErrors(prev => ({ ...prev, review: errorMsg }));
  };

  const handleReviewSubmit = async () => {
    if (errors.review) return;
    try {
        if (userReview) {
            await api.patch(`/user/review/${userReview.id}`, reviewData);
        } else {
            await api.post(`/user/review/${id}`, reviewData);
        }
        setErrors(prev => ({ ...prev, review: null }));
        await loadReviews(); 
        if (!userReview) setReviewData({ rating: 5, comment: '' });
        alert("Review saved!");
    } catch (err) {
        const msg = typeof err.response?.data === 'object' ? "Failed to save review" : err.response?.data;
        setErrors(prev => ({ ...prev, review: msg }));
    }
  };

  const handleDeleteReviewBySupport = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await api.delete(`/support/review/${reviewId}`);
        loadReviews();
      } catch (err) {
        alert("Error deleting review");
      }
    }
  };

  /* ================= DATA LOADING ================= */
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const adRes = await api.get(`/real-estates/${id}`);
        setAd(adRes.data);
        setEditData(adRes.data);

        if (role === 'USER') {
          const myAdsRes = await api.get('/real-estates/user');
          const ownership = myAdsRes.data.some(myAd => myAd.id === parseInt(id));
          setIsOwner(ownership);
          await loadInquiries(); 
        }
        await loadReviews();
      } catch (err) {
        console.error("Error loading data", err);
      } finally {
        setIsLoading(false); 
      }
    };
    fetchData();
  }, [id, role]);

  const loadReviews = async () => {
    try {
      const res = await api.get(`/user/real-estate/reviews/${id}`);
      setReviews(res.data);
    } catch (e) { console.log("Reviews error", e); }
  };

  const loadInquiries = async () => {
    try {
      const res = await api.get(`/user/real-estate-queries/${id}`);
      setInquiries(res.data);
    } catch (e) { console.log("Inquiries error", e); }
  };

  /* ================= LOGIC & HANDLERS ================= */
  const sortedInquiries = [...inquiries].sort((a, b) => {
    if (!a.response && b.response) return -1;
    if (a.response && !b.response) return 1;
    return 0;
  });

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData({ ...editData, [name]: value });
    
    let errorMsg = null;
    if (name === 'title' && !titleRegex.test(value)) errorMsg = "Letters, numbers and spaces only.";
    if (name === 'location' && value && !generalRegex.test(value)) errorMsg = "Invalid characters in location.";
    if (name === 'description' && value && !generalRegex.test(value)) errorMsg = "Invalid characters in description.";
    if (name === 'price' && (parseFloat(value) <= 0 || parseFloat(value) > 10000000)) errorMsg = "Price must be between 0 and 10,000,000.";

    setErrors(prev => ({
        ...prev,
        edit: { 
            ...prev.edit, 
            [name]: errorMsg,
            server: null // Brišemo serversku grešku čim korisnik počne ispravljati
        }
    }));
  };

  const handleSaveEdit = async () => {
    // Provjera da li ima ijedna error poruka u objektu (osim server errora koji smo gore očistili)
    const hasErrors = Object.keys(errors.edit).some(key => key !== 'server' && errors.edit[key] !== null);
    if (hasErrors) return;

    try {
      await api.patch(`/real-estates/${id}`, editData);
      setShowEditModal(false);
      window.location.reload();
    } catch (err) { 
      const errorData = err.response?.data;
      const msg = typeof errorData === 'object' ? (errorData.message || "Update failed") : errorData;
      setErrors(prev => ({ ...prev, edit: { ...prev.edit, server: msg } })); 
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this ad?')) {
      await api.delete(`/real-estates/${id}`);
      navigate('/user/dashboard');
    }
  };

  const handleAnswerChange = (e) => {
    const val = e.target.value;
    setAnswer(val);
    let errorMsg = null;
    if (val && !generalRegex.test(val)) errorMsg = "Invalid characters detected.";
    setErrors(prev => ({ ...prev, answer: errorMsg }));
  };

  const handleAnswerSubmit = async () => {
    if (errors.answer || !answer.trim()) return;
    try {
        await api.patch(`/user/real-estate-queries/${selectedInquiry.id}`, 
            answer, 
            { headers: { 'Content-Type': 'text/plain' } }
        );
        setSelectedInquiry(null);
        setAnswer('');
        setErrors(prev => ({ ...prev, answer: null }));
        loadInquiries();
    } catch (e) { 
        setErrors(prev => ({ ...prev, answer: e.response?.data || "Error" }));
    }
  };

  const handleQuestionChange = (e) => {
    const val = e.target.value;
    setUserQuestion(val);
    let errorMsg = null;
    if (val && !generalRegex.test(val)) errorMsg = "Invalid characters detected.";
    setErrors(prev => ({ ...prev, inquiry: errorMsg }));
  };

  const handleSendQuestion = async () => {
    if (!userQuestion.trim() || errors.inquiry) return;
    try {
      await api.post(`/user/real-estate-query/${id}`, 
        userQuestion,
        { headers: { 'Content-Type': 'text/plain' } } 
      );
      setUserQuestion('');
      setErrors(prev => ({ ...prev, inquiry: null }));
      alert("Inquiry sent!");
      loadInquiries();
    } catch (err) {
      setErrors(prev => ({ ...prev, inquiry: err.response?.data || "Error" }));
    }
  };

  if (isLoading || !ad) {
    return (
      <Container className="mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <div className="mb-4">
        <Button variant="outline-secondary" onClick={() => navigate('/oglasi')}>← Back</Button>
      </div>

      <Row>
        <Col lg={8}>
          <Card className="p-4 shadow-sm mb-4 border-0">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <h2 className="fw-bold text-primary">{ad.title}</h2>
                <span className="text-muted"><i className="bi bi-geo-alt-fill"></i> {ad.location}</span>
                <br /><small>Owner: <strong>{ad.ownerUsername}</strong></small>
              </div>
              <Badge bg={ad.status === 'ACTIVE' ? 'success' : 'secondary'}>{ad.status}</Badge>
            </div>
            <hr />
            <Row className="mb-3 text-center">
              <Col><strong>Price</strong><br/><span className="text-success fw-bold">{ad.price} KM</span></Col>
              <Col><strong>Area</strong><br/>{ad.area} m²</Col>
              <Col><strong>Year</strong><br/>{ad.yearBuilt}.</Col>
            </Row>
            <h5>Description</h5>
            <p className="text-secondary" style={{ whiteSpace: 'pre-line' }}>{ad.description}</p>
            {isOwner && (
              <div className="d-flex gap-2 mt-4 pt-3 border-top">
                <Button variant="warning" onClick={() => setShowEditModal(true)}>Edit Ad</Button>
                <Button variant="danger" onClick={handleDelete}>Delete Ad</Button>
              </div>
            )}
          </Card>

          <Card className="p-4 shadow-sm mb-4 border-0">
            <h5 className="fw-bold mb-3">User Reviews</h5>
            <ListGroup variant="flush">
              {reviews.map((r) => (
                <ListGroup.Item key={r.id} className="px-0">
                  <div className="d-flex justify-content-between">
                    <strong>{r.username} <span className="text-warning">{"★".repeat(r.rating)}</span></strong>
                    {role === 'SUPPORT' && <Button variant="link" className="text-danger p-0" onClick={() => handleDeleteReviewBySupport(r.id)}>Delete</Button>}
                  </div>
                  <p className="small text-muted">{r.comment}</p>
                </ListGroup.Item>
              ))}
              {reviews.length === 0 && <p className="text-muted small">No reviews yet.</p>}
            </ListGroup>
          </Card>
        </Col>

        <Col lg={4}>
          {role === 'USER' && inquiries.length > 0 && (
  <Card className="p-3 shadow-sm mb-4 border-0 bg-light">
    {/* IZMJENA: Dinamički naslov koji se prilagođava posjetiocu */}
    <h6 className="fw-bold border-bottom pb-2">
      {isOwner ? `Inquiries (${inquiries.length})` : "My Inquiries"}
    </h6>

    <ListGroup variant="flush">
      {sortedInquiries.map((iq) => (
        <ListGroup.Item key={iq.id} className="bg-transparent px-0 mb-2 border-0">
          <div
            className={`p-3 rounded shadow-sm ${
              iq.response ? "bg-white border" : "bg-warning-subtle border border-warning"
            }`}
            
            /* IZMJENA: Samo vlasnik može otvoriti modal za odgovor klikom na neodgovoreni upit */
            onClick={() => isOwner && !iq.response && setSelectedInquiry(iq)}
            
            /* IZMJENA: Kursor se mijenja u pointer (ruku) samo vlasniku kako bi znao da može kliknuti */
            style={{ 
              cursor: (isOwner && !iq.response) ? "pointer" : "default" 
            }}
          >
            {/* Pitanje korisnika */}
            <div className="fw-bold small">{iq.question}</div>

            {/* Prikaz odgovora ili statusnog bedža */}
            {iq.response ? (
              <div className="text-success small mt-2">✓ {iq.response}</div>
            ) : (
              <Badge bg="warning" text="dark" className="mt-2">
                {/* IZMJENA: Tekst na bedžu zavisi od toga ko gleda */}
                {isOwner ? "Answer" : "Awaiting response..."}
              </Badge>
            )}

            {/* Opcionalno: Vlasniku prikazujemo ko ga je pitao */}
            {isOwner && iq.senderUsername && (
              <div className="text-muted mt-2" style={{ fontSize: '10px' }}>
                From: {iq.senderUsername}
              </div>
            )}
          </div>
        </ListGroup.Item>
      ))}
    </ListGroup>
  </Card>
)}

          {role === 'USER' && !isOwner && (
          <>
            <Card className="p-3 shadow-sm mb-4 border-0 bg-light">
              <h6 className="fw-bold">{userReview ? "Edit Review" : "Leave a Review"}</h6>
              <Form.Select 
                size="sm" className="mb-2"
                value={reviewData.rating}
                onChange={(e) => setReviewData({...reviewData, rating: parseInt(e.target.value)})}
              >
                {[5, 4, 3, 2, 1].map(num => <option key={num} value={num}>{num} ★</option>)}
              </Form.Select>
              <Form.Control 
                as="textarea" rows={2} className="mb-1"
                placeholder="Comment..." 
                value={reviewData.comment}
                isInvalid={!!errors.review}
                onChange={handleReviewChange}
              />
              <Form.Control.Feedback type="invalid">{errors.review}</Form.Control.Feedback>
              <Button 
                variant="warning" size="sm" className="w-100 mt-2" 
                onClick={handleReviewSubmit}
                disabled={!!errors.review || !reviewData.comment.trim()}
              >Submit</Button>
            </Card>

            <Card className="p-3 shadow-sm border-primary">
              <h6>Contact Seller</h6>
              <Form.Control 
                as="textarea" rows={3} className="mb-1"
                placeholder="Ask a question..." 
                value={userQuestion}
                isInvalid={!!errors.inquiry}
                onChange={handleQuestionChange}
              />
              <Form.Control.Feedback type="invalid">{errors.inquiry}</Form.Control.Feedback>
              <Button variant="primary" className="w-100 mt-2" onClick={handleSendQuestion} disabled={!userQuestion.trim() || !!errors.inquiry}>Send</Button>
            </Card>
          </>
          )}
        </Col>
      </Row>

      {/* --- EDIT MODAL --- */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered size="lg">
        <Modal.Header closeButton><Modal.Title>Edit Real Estate</Modal.Title></Modal.Header>
        <Modal.Body>
          {errors.edit.server && <div className="alert alert-danger">{errors.edit.server}</div>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Title</Form.Label>
              <Form.Control 
                name="title" value={editData.title || ''} 
                onChange={handleEditChange} isInvalid={!!errors.edit.title}
              />
              <Form.Control.Feedback type="invalid">{errors.edit.title}</Form.Control.Feedback>
            </Form.Group>
            
            <Row>
                <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold">Price (KM)</Form.Label>
                        <Form.Control 
                            type="number" name="price" 
                            value={editData.price || ''} 
                            onChange={handleEditChange} 
                            isInvalid={!!errors.edit.price}
                        />
                        <Form.Control.Feedback type="invalid">{errors.edit.price}</Form.Control.Feedback>
                    </Form.Group>
                </Col>
                <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold">Location</Form.Label>
                        <Form.Control 
                            name="location" value={editData.location || ''} 
                            onChange={handleEditChange} 
                            isInvalid={!!errors.edit.location}
                        />
                        <Form.Control.Feedback type="invalid">{errors.edit.location}</Form.Control.Feedback>
                    </Form.Group>
                </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Description</Form.Label>
              <Form.Control 
                as="textarea" rows={4} name="description" 
                value={editData.description || ''} onChange={handleEditChange}
                isInvalid={!!errors.edit.description}
              />
              <Form.Control.Feedback type="invalid">{errors.edit.description}</Form.Control.Feedback>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>Cancel</Button>
          <Button 
            variant="primary" 
            onClick={handleSaveEdit} 
            disabled={Object.values(errors.edit).some(e => e !== null)}
          >Save Changes</Button>
        </Modal.Footer>
      </Modal>

      {/* --- ANSWER MODAL --- */}
      <Modal show={!!selectedInquiry} onHide={() => setSelectedInquiry(null)} centered>
        <Modal.Header closeButton><Modal.Title>Answer</Modal.Title></Modal.Header>
        <Modal.Body>
          <p><strong>Q:</strong> {selectedInquiry?.question}</p>
          <Form.Control 
            as="textarea" rows={3} value={answer} 
            isInvalid={!!errors.answer}
            onChange={handleAnswerChange}
          />
          <Form.Control.Feedback type="invalid">{errors.answer}</Form.Control.Feedback>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="primary" 
            onClick={handleAnswerSubmit} 
            disabled={!answer.trim() || !!errors.answer}
          >Send Answer</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default RealEstateDetailsPage;