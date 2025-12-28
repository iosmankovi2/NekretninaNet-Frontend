import React, { useEffect, useState } from 'react';
import {
  Card,
  Button,
  Tab,
  Tabs,
  Table,
  Modal,
  Form,
  Badge,
  Collapse,
  Row,
  Col
} from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import { useLocation } from 'react-router-dom';
import api from '../api/api';

/* ===== REGEX (Synced with Backend DTO) ===== */
const nameRegex = /^[A-Za-zČĆŽŠĐčćžšđ -]+$/;
const usernameRegex = /^[A-Za-z0-9._]+$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\d{3}-\d{3}-\d{3}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,}$/;
const responseRegex = /^[A-Za-z0-9 .,!?\-()čćžšđČĆŽŠĐ]*$/;

const SupportDashboard = () => {
  const location = useLocation();
  const activeTab = new URLSearchParams(location.search).get('tab') || 'accounts';

  /* ================= STATE ================= */
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [requests, setRequests] = useState([]);
  const [openRow, setOpenRow] = useState(null);

  const [selected, setSelected] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [answerText, setAnswerText] = useState('');

  const [errors, setErrors] = useState({});
  const [searchUsername, setSearchUsername] = useState('');

  /* ================= REAL-TIME VALIDATION LOGIC ================= */
  const validateField = (name, value) => {
    let error = "";
    if (name === 'firstName' || name === 'lastName') {
      if (!value?.trim()) error = "Field is required";
      else if (!nameRegex.test(value)) error = "Only letters allowed";
      else if (value.length > 50) error = "Max 50 characters";
    }
    if (name === 'username') {
      if (!value?.trim()) error = "Username is required";
      else if (value.length < 4 || value.length > 15) error = "4-15 characters required";
      else if (!usernameRegex.test(value)) error = "Only letters, numbers, . and _ allowed";
    }
    if (name === 'email') {
      if (!value?.trim()) error = "Email is required";
      else if (!emailRegex.test(value)) error = "Invalid email format";
    }
    if (name === 'phoneNumber' && value) {
      if (!phoneRegex.test(value)) error = "Format must be XXX-XXX-XXX";
    }
    if (name === 'password' && value) {
      if (!passwordRegex.test(value)) error = "Min 12 chars (must include Uppercase, Lowercase, and Number)";
    }
    if (name === 'answerText') {
      if (!value?.trim()) error = "Response cannot be blank";
      else if (value.length > 500) error = "Max 500 characters";
      else if (!responseRegex.test(value)) error = "Invalid characters detected";
    }

    setErrors(prev => ({ ...prev, [name]: error }));
    return error;
  };

  /* ================= HELPERS ================= */
  const openModal = (type, data = null) => {
    setSelected(data);
    setModalType(type);
    setErrors({});
    if (type === 'answer') {
      setAnswerText(data?.response || '');
    }
  };

  const closeModal = () => {
    setSelected(null);
    setModalType(null);
    setAnswerText('');
    setErrors({});
  };

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    loadUsers();
    loadRequests();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await api.get('/support/regular-users-accounts');
      setUsers(res.data);
    } catch { console.error('Failed to load users'); }
  };

  const loadReviews = async (username) => {
    if (!username) return setReviews([]);
    try {
      const res = await api.get('/support/reviews', { params: { username } });
      setReviews(res.data);
    } catch { setReviews([]); }
  };

  const loadRequests = async () => {
    try {
      const res = await api.get('/support/requests');
      const data = Array.isArray(res.data) ? res.data : (res.data.content || []);
      setRequests(data);
    } catch { setRequests([]); }
  };

  /* ================= ACTIONS ================= */
  const saveUser = async () => {
    const fieldErrors = {};
    ['firstName', 'lastName', 'username', 'email'].forEach(f => {
        const err = validateField(f, selected[f]);
        if(err) fieldErrors[f] = err;
    });

    if (Object.values(fieldErrors).some(x => x !== "")) return;

    try {
      const payload = { ...selected, phoneNumber: selected.phoneNumber?.trim() || null };
      if (!selected.password) delete payload.password;
      
      await api.patch(`/support/regular-users-accounts/${selected.id}`, payload);
      setUsers(users.map(u => u.id === selected.id ? { ...u, ...payload } : u));
      closeModal();
    } catch (err) {
      setErrors({ api: err.response?.data?.message || 'Update failed' });
    }
  };

  const sendAnswer = async () => {
    if (validateField('answerText', answerText)) return;

    try {
      const res = await api.patch(`/support/request/${selected.id}`, { response: answerText });
      setRequests(prev => prev.map(r => r.id === selected.id ? { ...r, response: res.data.response, status: res.data.status } : r));
      closeModal();
    } catch(err) {
      setErrors({ api: err.response?.data?.message || 'Failed to send answer' });
    }
  };

  const deleteUser = async () => {
    try {
      await api.delete(`/support/regular-users-accounts/${selected.id}`);
      setUsers(users.filter(u => u.id !== selected.id));
      closeModal();
    } catch { alert('Delete operation failed'); }
  };

  const deleteReview = async () => {
    try {
      
      await api.delete(`/support/review/${selected.id}`);
      
      setReviews(reviews.filter(r => r.id !== selected.id));
      
      closeModal();
    } catch (err) {
      alert('Failed to delete review');
      //console.error(err);
    }
  };

  const sortedRequests = [...requests].sort((a, b) => {
    if (!a.response && b.response) return -1;
    if (a.response && !b.response) return 1;
    return new Date(b.queryDate) - new Date(a.queryDate);
  });

  return (
    <DashboardLayout role="SUPPORT">
      <Tabs activeKey={activeTab} onSelect={(k) => setOpenRow(null)} className="mb-3 shadow-sm">
        
        {/* ACCOUNTS TAB */}
        <Tab eventKey="accounts" title="User Accounts">
          <Card className="p-4 shadow-sm border-0">
            <h4 className="fw-bold mb-3">Manage Accounts</h4>
            <Table striped hover responsive className="align-middle">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <React.Fragment key={u.id}>
                    <tr onClick={() => setOpenRow(openRow === u.id ? null : u.id)} style={{ cursor: 'pointer' }}>
                      <td>{u.id}</td>
                      <td>{u.firstName} {u.lastName}</td>
                      <td onClick={e => e.stopPropagation()}>
                        <Button size="sm" variant="warning" onClick={() => openModal('editUser', { ...u, password: '' })}>Update</Button>
                        <Button size="sm" variant="danger" className="ms-2" onClick={() => openModal('deleteUser', u)}>Delete</Button>
                      </td>
                    </tr>
                    <tr>
                      <td colSpan="3" className="p-0 border-0">
                        <Collapse in={openRow === u.id}>
                          <div className="p-3 bg-light small border-start border-primary border-4">
                            <p className="mb-1"><strong>Username:</strong> {u.username}</p>
                            <p className="mb-1"><strong>Email:</strong> {u.email}</p>
                            <p className="mb-1"><strong>Phone:</strong> {u.phoneNumber || 'N/A'}</p>
                            <p className="mb-0"><strong>Address:</strong> {u.address || 'N/A'}</p>
                          </div>
                        </Collapse>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </Table>
          </Card>
        </Tab>

        {/* REVIEWS TAB */}
        <Tab eventKey="reviews" title="Reviews">
          <Card className="p-4 shadow-sm border-0">
            <h4 className="fw-bold mb-3">Review Management</h4>
            <Form className="d-flex gap-2 mb-3" onSubmit={(e) => { e.preventDefault(); loadReviews(searchUsername); }}>
              <Form.Control placeholder="Search by username..." value={searchUsername} onChange={e => setSearchUsername(e.target.value)} />
              <Button variant="primary" onClick={() => loadReviews(searchUsername)}>Search</Button>
            </Form>
            {reviews.length > 0 ? (
              <Table striped hover responsive className="small">
                <thead>
                  <tr>
                    <th>Rating</th>
                    <th>Comment</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map(r => (
                    <tr key={r.id}>
                      <td><span className="fw-bold text-warning">{r.rating} ★</span></td>
                      <td>{r.comment}</td>
                      <td>{new Date(r.date).toLocaleDateString()}</td>
                      <td><Badge bg={r.status === 'ACTIVE' ? 'success' : 'secondary'}>{r.status}</Badge></td>
                      <td><Button size="sm" variant="danger" onClick={() => openModal('deleteReview', r)}>Delete</Button></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : <p className="text-muted text-center py-3">No reviews found for this user.</p>}
          </Card>
        </Tab>

        {/* REQUESTS TAB */}
        <Tab eventKey="requests" title="Support Requests">
          <Card className="p-4 shadow-sm border-0">
            <h4 className="fw-bold mb-3">Customer Support Requests</h4>
            <Table striped hover responsive className="align-middle">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedRequests.map(r => (
                  <React.Fragment key={r.id}>
                    <tr onClick={() => setOpenRow(openRow === r.id ? null : r.id)} style={{ cursor: 'pointer' }}>
                      <td>{r.user?.username}</td>
                      <td>{new Date(r.queryDate).toLocaleDateString()}</td>
                      <td><Badge bg={r.status === 'ANSWERED' ? 'success' : 'warning'}>{r.status}</Badge></td>
                      <td><Button size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); openModal('answer', r); }}>Answer</Button></td>
                    </tr>
                    <tr>
                      <td colSpan="4" className="p-0 border-0">
                        <Collapse in={openRow === r.id}>
                          <div className="p-3 bg-light small border-start border-info border-4">
                            <p><strong>Question:</strong> {r.question}</p>
                            {r.response && <><hr /><p className="text-success"><strong>Response:</strong> {r.response}</p></>}
                          </div>
                        </Collapse>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </Table>
          </Card>
        </Tab>
      </Tabs>

      {/* MODAL: EDIT USER */}
      <Modal show={modalType === 'editUser'} onHide={closeModal} size="lg" centered>
        <Modal.Header closeButton><Modal.Title>Update User Profile</Modal.Title></Modal.Header>
        <Modal.Body>
          {errors.api && <div className="alert alert-danger py-2">{errors.api}</div>}
          {selected && (
            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>First Name</Form.Label>
                    <Form.Control 
                      isInvalid={!!errors.firstName}
                      value={selected.firstName || ''} 
                      onChange={e => {
                        setSelected({...selected, firstName: e.target.value});
                        validateField('firstName', e.target.value);
                      }} 
                    />
                    <Form.Control.Feedback type="invalid">{errors.firstName}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Last Name</Form.Label>
                    <Form.Control 
                      isInvalid={!!errors.lastName}
                      value={selected.lastName || ''} 
                      onChange={e => {
                        setSelected({...selected, lastName: e.target.value});
                        validateField('lastName', e.target.value);
                      }} 
                    />
                    <Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label>Username</Form.Label>
                <Form.Control 
                  isInvalid={!!errors.username}
                  value={selected.username || ''} 
                  onChange={e => {
                    setSelected({...selected, username: e.target.value});
                    validateField('username', e.target.value);
                  }} 
                />
                <Form.Control.Feedback type="invalid">{errors.username}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Email Address</Form.Label>
                <Form.Control 
                  isInvalid={!!errors.email}
                  value={selected.email || ''} 
                  onChange={e => {
                    setSelected({...selected, email: e.target.value});
                    validateField('email', e.target.value);
                  }} 
                />
                <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>New Password (leave blank to keep current)</Form.Label>
                <Form.Control 
                  type="password"
                  isInvalid={!!errors.password}
                  value={selected.password || ''} 
                  onChange={e => {
                    setSelected({...selected, password: e.target.value});
                    validateField('password', e.target.value);
                  }} 
                />
                <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
              </Form.Group>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Phone (XXX-XXX-XXX)</Form.Label>
                    <Form.Control 
                      isInvalid={!!errors.phoneNumber}
                      value={selected.phoneNumber || ''} 
                      onChange={e => {
                        setSelected({...selected, phoneNumber: e.target.value});
                        validateField('phoneNumber', e.target.value);
                      }} 
                    />
                    <Form.Control.Feedback type="invalid">{errors.phoneNumber}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Address</Form.Label>
                    <Form.Control 
                      value={selected.address || ''} 
                      onChange={e => setSelected({...selected, address: e.target.value})} 
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>Cancel</Button>
          <Button 
            disabled={Object.values(errors).some(x => x !== "")} 
            onClick={saveUser}
          >
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* MODAL: ANSWER REQUEST */}
      <Modal show={modalType === 'answer'} onHide={closeModal} centered>
        <Modal.Header closeButton><Modal.Title>Respond to Support Ticket</Modal.Title></Modal.Header>
        <Modal.Body>
          <p className="bg-light p-2 rounded small"><strong>User Question:</strong> {selected?.question}</p>
          <Form.Group>
            <Form.Label>Official Response</Form.Label>
            <Form.Control 
              as="textarea" 
              rows={4} 
              isInvalid={!!errors.answerText}
              value={answerText} 
              onChange={e => {
                setAnswerText(e.target.value);
                validateField('answerText', e.target.value);
              }} 
              placeholder="Enter your response to the user..." 
            />
            <Form.Control.Feedback type="invalid">{errors.answerText}</Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>Cancel</Button>
          <Button 
            variant="primary"
            disabled={!!errors.answerText || !answerText.trim()} 
            onClick={sendAnswer}
          >
            Send Response
          </Button>
        </Modal.Footer>
      </Modal>

      {/* MODAL: DELETE CONFIRMATION */}
      <Modal show={modalType === 'deleteUser' || modalType === 'deleteReview'} onHide={closeModal} centered>
        <Modal.Header closeButton><Modal.Title>Confirm Deletion</Modal.Title></Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this {modalType === 'deleteUser' ? 'user account' : 'review'}? 
          This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>Cancel</Button>
          <Button variant="danger" onClick={modalType === 'deleteUser' ? deleteUser : deleteReview}>Confirm Delete</Button>
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
};

export default SupportDashboard;