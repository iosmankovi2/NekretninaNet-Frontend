import React, { useEffect, useState } from 'react';
import { Container, Card, Button, Badge, Modal, Form, ListGroup, Row, Col } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';

const RealEstateDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Auth and Data State
  const role = localStorage.getItem('role'); 
  const [isOwner, setIsOwner] = useState(false);
  const [ad, setAd] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [inquiries, setInquiries] = useState([]);
  const [reviews, setReviews] = useState([]);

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
  const handleReviewSubmit = async () => {
    const generalRegex = /^[A-Za-z0-9 .,!?\-()čćžšđČĆŽŠĐ\n\r]*$/;
    
    if (reviewData.comment.length > 100) {
        alert("Comment is too long!");
        return;
    }

    try {
        if (userReview) {
            await api.patch(`/user/review/${userReview.id}`, reviewData);
            alert("Review updated!");
        } else {
            await api.post(`/user/review/${id}`, reviewData);
            alert("Review posted!");
        }

        await loadReviews(); 
        
        if (!userReview) {
            setReviewData({ rating: 5, comment: '' });
        }
        
    } catch (err) {
        alert(err.response?.data || "Error saving review");
    }
};

const handleDeleteReviewBySupport = async (reviewId) => {
  if (window.confirm('Are you sure you want to delete this review?')) {
    try {
      await api.delete(`/support/review/${reviewId}`);
      alert("Review deleted successfully.");
      loadReviews();
    } catch (err) {
      alert("Error deleting review: " + (err.response?.data || err.message));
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
  
  // Sort Inquiries: Unanswered first
  const sortedInquiries = [...inquiries].sort((a, b) => {
    if (!a.response && b.response) return -1;
    if (a.response && !b.response) return 1;
    return 0;
  });

  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleSaveEdit = async () => {
    const titleRegex = /^[A-Za-z0-9 čćžšđČĆŽŠĐ]+$/;
    const generalRegex = /^[A-Za-z0-9 .,!?\-()čćžšđČĆŽŠĐ\n\r]*$/;
    if (!titleRegex.test(editData.title)) {
      alert("Title can only contain letters, numbers and spaces.");
      return;
    }

    if (editData.description && !generalRegex.test(editData.description)) {
        alert("Description contains invalid characters.");
        return;
    }
    try {
      await api.patch(`/real-estates/${id}`, editData);
      setShowEditModal(false);
      window.location.reload();
    } catch (err) { 
      const errorMsg = err.response?.data?.message || err.response?.data || 'Update failed';
      alert(errorMsg); 
  }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this ad?')) {
      await api.delete(`/real-estates/${id}`);
      navigate('/user/dashboard');
    }
  };

  const handleAnswerSubmit = async () => {
    try {
        await api.patch(`/user/real-estate-queries/${selectedInquiry.id}`, 
            answer, 
            { headers: { 'Content-Type': 'text/plain' } }
        );
        
        setSelectedInquiry(null);
        setAnswer('');
        loadInquiries();
    } catch (e) { 
        const errorMsg = e.response?.data || "Error sending answer";
        alert(errorMsg); 
    }
  };

  const handleSendQuestion = async () => {
    if (!userQuestion.trim()) {
      alert("Please enter a question.");
      return;
    }

    try {
      await api.post(`/user/real-estate-query/${id}`, 
        userQuestion,
        { headers: { 'Content-Type': 'text/plain' } } 
      );
      
      setUserQuestion('');
      alert("Inquiry sent to the owner!");
      loadInquiries();
    } catch (err) {
      const errorMsg = err.response?.data || "Error sending inquiry";
      alert(errorMsg); 
    }
  };

  if (isLoading || !ad) {
    return (
      <Container className="mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2 text-muted">Loading property details...</p>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      {/* --- BACK BUTTON --- */}
      <div className="mb-4">
        <Button 
          variant="outline-secondary" 
          onClick={() => navigate('/')}
          className="d-flex align-items-center gap-2"
        >
          ← Back to Home Page
        </Button>
      </div>
      <Row>
        <Col lg={8}>
          {/* --- AD DETAILS --- */}
          <Card className="p-4 shadow-sm mb-4 border-0">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <h2 className="fw-bold text-primary">{ad.title}</h2>
                <div className="d-flex flex-column gap-1 mb-3">
                  <span className="text-muted">
                    <i className="bi bi-geo-alt-fill me-1"></i> {ad.location}
                  </span>
                  <span className="text-dark small">
                    <i className="bi bi-person-circle me-1"></i> 
                    Owner: <strong>{ad.ownerUsername || 'Unknown User'}</strong>
                  </span>
              </div>
              </div>
              <Badge bg={ad.status === 'ACTIVE' ? 'success' : 'secondary'} className="px-3 py-2">
                {ad.status}
              </Badge>
            </div>
            <hr />
            <Row className="mb-3 text-center">
              <Col><strong>Price</strong><br/><span className="text-success fw-bold">{ad.price} KM</span></Col>
              <Col><strong>Area</strong><br/>{ad.area} m²</Col>
              <Col><strong>Year Built</strong><br/>{ad.yearBuilt}.</Col>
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

          {/* --- REVIEWS --- */}
          <Card className="p-4 shadow-sm mb-4 border-0">
            <h5 className="fw-bold mb-3">User Reviews</h5>
            {reviews.length === 0 ? (
              <p className="text-muted small">No reviews yet.</p>
            ) : (
              <ListGroup variant="flush">
                {reviews.map((r) => (
                  <ListGroup.Item key={r.id} className="px-0">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{r.username || 'User'}</strong>
                        <span className="text-warning ms-2">{"★".repeat(r.rating)}</span>
                      </div>
                      
                      {role === 'SUPPORT' && (
                        <Button 
                          variant="outline-danger" 
                          size="sm" 
                          className="py-0 px-2"
                          style={{ fontSize: '0.75rem' }}
                          onClick={() => handleDeleteReviewBySupport(r.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                    <p className="small text-muted mb-0 mt-1">{r.comment}</p>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </Card>
        </Col>

        <Col lg={4}>
          {/* --- INQUIRIES (OWNER VIEW) --- */}
          {isOwner && (
            <Card className="p-3 shadow-sm mb-4 border-0 bg-light">
              <h6 className="fw-bold border-bottom pb-2">Customer Inquiries ({inquiries.length})</h6>
              <ListGroup variant="flush">
                {sortedInquiries.map(iq => (
                  <ListGroup.Item key={iq.id} className="bg-transparent px-0 mb-2 border-0">
                    <div 
                      className={`p-3 rounded shadow-sm ${iq.response ? 'bg-white border' : 'bg-warning-subtle border border-warning'}`}
                      onClick={() => !iq.response && setSelectedInquiry(iq)}
                      style={{ cursor: iq.response ? 'default' : 'pointer' }}
                    >
                      <div className="fw-bold small">{iq.question}</div>
                      {iq.response ? (
                        <div className="text-success small mt-2">✓ {iq.response}</div>
                      ) : (
                        <Badge bg="warning" text="dark" className="mt-2">Click to answer</Badge>
                      )}
                    </div>
                  </ListGroup.Item>
                ))}
                {inquiries.length === 0 && <small className="text-muted">No inquiries yet.</small>}
              </ListGroup>
            </Card>
          )}

          {/* --- CONTACT FORM & FEEDBACK (VISITOR VIEW) --- */}
          {role === 'USER' && !isOwner && (
          <>
            {/* ADD/EDIT REVIEW CARD */}
            <Card className="p-3 shadow-sm mb-4 border-0 bg-light">
              <h6 className="fw-bold border-bottom pb-2">
                {userReview ? "Edit Your Review" : "Leave a Review"}
              </h6>
              <Form.Group className="mb-2">
                <Form.Label className="small fw-bold">Rating (1-5):</Form.Label>
                <Form.Select 
                  size="sm"
                  value={reviewData.rating}
                  onChange={(e) => setReviewData({...reviewData, rating: parseInt(e.target.value)})}
                >
                  {[5, 4, 3, 2, 1].map(num => <option key={num} value={num}>{num} ★</option>)}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small fw-bold">Comment ({reviewData.comment.length}/100):</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={2} 
                  maxLength={100}
                  value={reviewData.comment}
                  onChange={(e) => setReviewData({...reviewData, comment: e.target.value})}
                  placeholder="Share your experience..."
                />
              </Form.Group>
              <Button variant="warning" size="sm" className="w-100 fw-bold" onClick={handleReviewSubmit}>
                {userReview ? "Update Review" : "Post Review"}
              </Button>
            </Card>
            {/* Prikaz korisnikovih prethodnih upita i odgovora */}
            {inquiries.length > 0 && (
              <Card className="p-3 shadow-sm mb-4 border-0 bg-light">
                <h6 className="fw-bold border-bottom pb-2">My Previous Inquiries</h6>
                <ListGroup variant="flush">
                  {inquiries.map(iq => (
                    <ListGroup.Item key={iq.id} className="bg-transparent px-0 border-0 mb-3">
                      <div className="p-3 rounded bg-white shadow-sm border">
                        <div className="small text-muted mb-1">My Question:</div>
                        <div className="fw-bold mb-2" style={{ fontSize: '0.9rem' }}>{iq.question}</div>
                        
                        {iq.response ? (
                          <div className="p-2 bg-success-subtle border-start border-success border-3 rounded">
                            <div className="small text-success fw-bold">Owner's Answer:</div>
                            <div style={{ fontSize: '0.85rem' }}>{iq.response}</div>
                          </div>
                        ) : (
                          <Badge bg="secondary" className="fw-normal">Awaiting response...</Badge>
                        )}
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card>
            )}

            {/* Forma za slanje novog upita (ostaje ista, ali sad je ispod liste) */}
            <Card className="p-3 shadow-sm mb-4 border-primary">
              <h6 className="fw-bold">Contact Seller</h6>
              <Form.Control 
                as="textarea" rows={3} className="mb-2" 
                placeholder="Ask about price, availability, or location..." 
                value={userQuestion}
                onChange={(e) => setUserQuestion(e.target.value)}
                maxLength={500}
              />
              <Button variant="primary" className="w-100" onClick={handleSendQuestion}>
                Send Inquiry
              </Button>
            </Card>
          </>
        )}
        </Col>
      </Row>

      {/* --- EDIT MODAL --- */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Real Estate Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Title</Form.Label>
                  <Form.Control 
                    name="title" 
                    value={editData.title || ''} 
                    onChange={handleEditChange}
                    maxLength={100} 
                    placeholder="Enter title..."
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Status</Form.Label>
                  <Form.Select 
                    name="status" 
                    value={editData.status || 'ACTIVE'} 
                    onChange={handleEditChange}
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Location</Form.Label>
              <Form.Control 
                name="location" 
                value={editData.location || ''} 
                onChange={handleEditChange}
                maxLength={50} 
                placeholder="City, neighborhood..."
              />
            </Form.Group>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Price (KM)</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="price" 
                    value={editData.price || ''} 
                    onChange={handleEditChange}
                    min="0.01" // Backend @Positive
                    max="1000000000"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Area (m²)</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="area" 
                    value={editData.area || ''} 
                    onChange={handleEditChange}
                    min="0.01" // Backend @Positive
                    max="10000"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Year Built</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="yearBuilt" 
                    value={editData.yearBuilt || ''} 
                    onChange={handleEditChange}
                    min="0" // Backend @Min(0)
                    max="9999"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Description</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={4} 
                name="description" 
                value={editData.description || ''} 
                onChange={handleEditChange}
                maxLength={550} 
                placeholder="Provide more details about the property..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="bg-light">
          <Button variant="outline-secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveEdit} className="px-4">
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* --- ANSWER MODAL --- */}
      <Modal show={!!selectedInquiry} onHide={() => setSelectedInquiry(null)} centered>
        <Modal.Header closeButton><Modal.Title>Answer Customer</Modal.Title></Modal.Header>
        <Modal.Body>
          <p><strong>Question:</strong> {selectedInquiry?.question}</p>
          <Form.Control 
            as="textarea" rows={3} 
            placeholder="Type your answer here..." 
            value={answer} 
            onChange={e => setAnswer(e.target.value)}
            maxLength={500} 
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setSelectedInquiry(null)}>Close</Button>
          <Button variant="primary" onClick={handleAnswerSubmit}>Send Answer</Button>
        </Modal.Footer>
      </Modal>

    </Container>
  );
};

export default RealEstateDetailsPage;