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
import { useParams } from 'react-router-dom';
import api from '../api/api'; 

const RealEstateDetailsWithInteractionsPage = () => {
  const { id } = useParams();

  const userId = localStorage.getItem('userId'); 
  const role = localStorage.getItem('role');

  const [ad, setAd] = useState(null);
  const [requests, setRequests] = useState([]);

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [answer, setAnswer] = useState('');

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    loadAd();
    loadRequests();
  }, []);

  const loadAd = async () => {
    try {
      const res = await api.get(`/real-estates/${id}`);
      setAd(res.data);
    } catch (err) {
      console.error('Failed to load real estate');
    }
  };

  const loadRequests = async () => {
    if (!userId) return;

    try {
      const res = await api.get(`/user/support-request/${userId}`);
      setRequests(res.data);
    } catch (err) {
      console.error('Failed to load support requests');
    }
  };

  /* ================= SEND REQUEST ================= */
 const handleSendRequest = async () => {
  try {
    await api.post(
      `/user/support-request/${userId}`,
      requestMessage,
      {
        headers: {
          'Content-Type': 'text/plain'
        }
      }
    );

    setRequestMessage('');
    setShowRequestModal(false);
    loadRequests();
  } catch (err) {
    console.error('Failed to send request', err);
  }
};


  /* ================= ANSWER REQUEST (SUPPORT) ================= */
  const handleSendAnswer = async () => {
    try {
      await api.post(
        `/support/support-request/${selectedRequest.id}/answer`,
        { answer }
      );

      setAnswer('');
      setSelectedRequest(null);
      loadRequests();
    } catch (err) {
      console.error('Failed to send answer');
    }
  };

  if (!ad) return <p className="text-center mt-5">Loading...</p>;

  return (
    <Container className="my-5">

      {/* ================= REAL ESTATE DETAILS ================= */}
      <Card className="p-4 shadow-sm mb-4">
        <h3>{ad.title}</h3>
        <p className="text-muted">{ad.location}</p>

        <p><strong>Price:</strong> {ad.price} KM</p>
        <p><strong>Area:</strong> {ad.area} m²</p>
        <p><strong>Description:</strong> {ad.description}</p>
      </Card>

      {/* ================= USER: SEND SUPPORT REQUEST ================= */}
      {role === 'USER' && (
        <Card className="p-4 shadow-sm mb-4">
          <h5>Requests & Support</h5>

          <Button onClick={() => setShowRequestModal(true)}>
            Send Support Request
          </Button>

          <ListGroup className="mt-3">
            {requests.map(r => (
              <ListGroup.Item
                key={r.id}
                className="d-flex justify-content-between"
              >
                {r.message}
                <Badge bg={r.status === 'ANSWERED' ? 'success' : 'warning'}>
                  {r.status}
                </Badge>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </Card>
      )}

      {/* ================= SUPPORT: ANSWER REQUEST ================= */}
      {role === 'SUPPORT' && (
        <Card className="p-4 shadow-sm">
          <h5>Support Requests</h5>

          <ListGroup>
            {requests.map(r => (
              <ListGroup.Item
                key={r.id}
                action
                onClick={() => setSelectedRequest(r)}
                className="d-flex justify-content-between"
              >
                {r.message}
                <Badge bg={r.status === 'ANSWERED' ? 'success' : 'warning'}>
                  {r.status}
                </Badge>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </Card>
      )}

      {/* ================= SEND REQUEST MODAL ================= */}
      <Modal show={showRequestModal} onHide={() => setShowRequestModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Send Support Request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Control
            as="textarea"
            rows={3}
            value={requestMessage}
            onChange={e => setRequestMessage(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={handleSendRequest}>Send</Button>
        </Modal.Footer>
      </Modal>

      {/* ================= ANSWER MODAL ================= */}
      <Modal show={!!selectedRequest} onHide={() => setSelectedRequest(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Answer Request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p><strong>Question:</strong> {selectedRequest?.message}</p>
          <Form.Control
            as="textarea"
            rows={3}
            value={answer}
            onChange={e => setAnswer(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={handleSendAnswer}>Send Answer</Button>
        </Modal.Footer>
      </Modal>

    </Container>
  );
};

export default RealEstateDetailsWithInteractionsPage;
