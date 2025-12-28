import React, { useEffect, useState } from 'react';
import {
  Card,
  Button,
  Tabs,
  Tab,
  Modal,
  Form,
  Badge,
  ListGroup,
  Collapse,
  Row,
  Col
} from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import { useLocation, useNavigate } from 'react-router-dom';
import api, { getUsernameFromToken } from '../api/api';

// Regex Patterns
const nameRegex = /^[A-Za-zČĆŽŠĐčćžšđ -]+$/;
const usernameRegex = /^[A-Za-z0-9._]+$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\d{3}-\d{3}-\d{3}$/;
const titleRegex = /^[A-Za-z0-9 čćžšđČĆŽŠĐ]+$/;
const locationRegex = /^[A-Za-z0-9. čćžšđČĆŽŠĐ]+$/;
const descriptionRegex = /^[A-Za-z0-9 .,!?\-()čćžšđČĆŽŠĐ\n\r]*$/;
const supportRegex = /^[A-Za-z0-9 .,!?\-()čćžšđČĆŽŠĐ]*$/;

const UserDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = new URLSearchParams(location.search).get('tab') || 'ads';

  /* ================= STATE ================= */
  const [ads, setAds] = useState([]);
  const [showAdModal, setShowAdModal] = useState(false);
  const [adErrors, setAdErrors] = useState({});
  const [adForm, setAdForm] = useState({
    title: '', price: '', location: '', area: '', yearBuilt: '', description: '',
  });

  const [supportRequests, setSupportRequests] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportForm, setSupportForm] = useState("");
  const [supportError, setSupportError] = useState(null);

  const [accountData, setAccountData] = useState({
    firstName: '', lastName: '', username: '', email: '', phoneNumber: '', address: '', password: ''
  });
  const [accountErrors, setAccountErrors] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [accRes, adsRes, suppRes] = await Promise.all([
          api.get('/user/account'),
          api.get('/real-estates/user'),
          api.get('/user/support-requests')
        ]);
        setAccountData({ ...accRes.data, password: '' });
        setAds(adsRes.data);
        setSupportRequests(suppRes.data);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      }
    };
    fetchData();
  }, []);

  /* ================= REAL-TIME AD VALIDATION ================= */
  const validateAdField = (name, value) => {
    let error = null;
    switch (name) {
      case 'title':
        if (!value.trim()) error = "Title is required";
        else if (value.length > 100) error = "Max 100 characters";
        else if (!titleRegex.test(value)) error = "Invalid characters";
        break;
      case 'price':
        const p = Number(value);
        if (!value) error = "Price is required";
        else if (p <= 0 || p > 10000000) error = "Price must be 1 - 10,000,000";
        break;
      case 'location':
        if (!value.trim()) error = "Location is required";
        else if (value.length > 50) error = "Max 50 characters";
        else if (!locationRegex.test(value)) error = "Invalid characters";
        break;
      case 'area':
        if (value && (Number(value) <= 0 || Number(value) > 10000)) error = "Area must be 1 - 10,000 m²";
        break;
      case 'yearBuilt':
        if (value && (Number(value) < 0 || Number(value) > 9999)) error = "Invalid year";
        break;
      case 'description':
        if (value && value.length > 550) error = "Max 550 characters";
        else if (value && !descriptionRegex.test(value)) error = "Invalid characters";
        break;
      default: break;
    }
    return error;
  };

  const handleAdChange = (e) => {
    const { name, value } = e.target;
    setAdForm(prev => ({ ...prev, [name]: value }));
    const error = validateAdField(name, value);
    setAdErrors(prev => ({ ...prev, [name]: error, server: null }));
  };

  const handleCreateAd = async () => {
    try {
      const payload = {
        ...adForm,
        price: Number(adForm.price),
        area: adForm.area ? Number(adForm.area) : null,
        yearBuilt: adForm.yearBuilt ? Number(adForm.yearBuilt) : null,
      };
      const res = await api.post('/real-estates', payload);
      setAds([res.data, ...ads]);
      setShowAdModal(false);
      setAdForm({ title: '', price: '', location: '', area: '', yearBuilt: '', description: '' });
      alert("Ad published!");
    } catch (err) {
      setAdErrors(prev => ({ ...prev, server: err.response?.data?.message || "Failed to create ad" }));
    }
  };

  /* ================= REAL-TIME SUPPORT VALIDATION ================= */
  const handleSupportChange = (e) => {
    const val = e.target.value;
    setSupportForm(val);
    if (!val.trim()) setSupportError("Question is required");
    else if (val.length > 500) setSupportError("Max 500 characters");
    else if (!supportRegex.test(val)) setSupportError("Invalid characters detected");
    else setSupportError(null);
  };

  const handleCreateSupportRequest = async () => {
    if (supportError || !supportForm.trim()) return;
    try {
      const res = await api.post('/user/support-request', supportForm.trim(), { headers: { 'Content-Type': 'text/plain' } });
      setSupportRequests([res.data, ...supportRequests]);
      setSupportForm("");
      setShowSupportModal(false);
    } catch (err) { alert("Error sending request"); }
  };

  /* ================= REAL-TIME ACCOUNT VALIDATION ================= */
  const validateAccountField = (name, value) => {
  let error = null;
  // Regex pravila (identična backendu)
  const nameRegex = /^[A-Za-zČĆŽŠĐčćžšđ -]+$/;
  const usernameRegex = /^[A-Za-z0-9._]+$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\d{3}-\d{3}-\d{3}$/;
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,}$/;

  switch (name) {
    case 'firstName':
    case 'lastName':
      if (!value?.trim()) error = "Required field";
      else if (value.length > 50) error = "Max 50 characters";
      else if (!nameRegex.test(value)) error = "Only letters, spaces and dashes";
      break;
    case 'username':
      if (value.length < 4 || value.length > 15) error = "Must be 4-15 characters";
      else if (!usernameRegex.test(value)) error = "Only letters, numbers, dot and underscore";
      break;
    case 'email':
      if (!emailRegex.test(value)) error = "Invalid email format";
      else if (value.length > 50) error = "Max 50 characters";
      break;
    case 'phoneNumber':
      // Ovdje ne koristimo 'isRequired' jer je opcionalno, samo format ako se unese
      if (value && !phoneRegex.test(value)) error = "Format: XXX-XXX-XXX";
      break;
    case 'address':
      if (value && value.length > 100) error = "Max 100 characters";
      break;
    case 'password':
      // Na update-u je password opcionalan, ali ako se unese, mora biti jak
      if (value && !passwordRegex.test(value)) 
        error = "Min 12 chars, must include uppercase, lowercase and number";
      break;
    default: break;
  }
  return error;
};

  const handleAccountChange = (e) => {
    const { name, value } = e.target;
    setAccountData(prev => ({ ...prev, [name]: value }));
    const error = validateAccountField(name, value);
    setAccountErrors(prev => ({ ...prev, [name]: error, server: null }));
  };

  const handleUpdateAccount = async () => {
  try {
    // Kreiraj čist objekat samo sa poljima koja DTO prima
    const payload = {
      firstName: accountData.firstName,
      lastName: accountData.lastName,
      username: accountData.username,
      email: accountData.email,
      phoneNumber: accountData.phoneNumber,
      address: accountData.address,
      password: accountData.password
    };

    if (!payload.password || payload.password.trim() === "") {
      delete payload.password;
    }

    if (!payload.phoneNumber || payload.phoneNumber.trim() === "") {
      payload.phoneNumber = null;
    }
    if (!payload.address || payload.address.trim() === "") {
      payload.address = null;
    }

    await api.patch('/user/account', payload);
    alert("Profile successfully updated!");
    
    setAccountData(prev => ({ ...prev, password: '' }));
  } catch (err) {
    const msg = err.response?.data?.message || "Update failed";
    setAccountErrors(prev => ({ ...prev, server: msg }));
  }
};

  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch (e) {}
    localStorage.clear();
    navigate('/login');
  };

  const handleDeleteAccount = async () => {
    try {
      await api.delete('/user/account');
      handleLogout();
    } catch (e) { alert("Delete failed"); }
  };

  return (
    <DashboardLayout role="USER">
      <Tabs activeKey={activeTab} onSelect={(k) => navigate(`?tab=${k}`)} className="mb-3 shadow-sm">
        
        {/* TAB: ADS */}
        <Tab eventKey="ads" title="My Ads">
          <Card className="p-4 border-0 shadow-sm">
            <div className="d-flex justify-content-between mb-4">
              <h4 className="fw-bold">My Real Estate Ads</h4>
              <Button variant="primary" onClick={() => setShowAdModal(true)}>+ Create Ad</Button>
            </div>
            {ads.length === 0 ? <p className="text-muted">No ads yet.</p> : (
              <Row>
                {ads.map(ad => (
                  <Col md={6} lg={4} key={ad.id} className="mb-3">
                    <Card className="h-100 shadow-sm border-0 action-card" onClick={() => navigate(`/real-estates/${ad.id}`)} style={{cursor:'pointer'}}>
                      <Card.Body>
                        <h6 className="fw-bold text-primary">{ad.title}</h6>
                        <small className="text-muted d-block mb-2">{ad.location}</small>
                        <Badge bg="success">{ad.price} KM</Badge>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            )}
          </Card>
        </Tab>

        {/* TAB: SUPPORT */}
        <Tab eventKey="requests" title="Support">
          <Card className="p-4 border-0 shadow-sm">
            <div className="d-flex justify-content-between mb-3">
              <h4 className="fw-bold">Support Requests</h4>
              <Button variant="outline-primary" onClick={() => setShowSupportModal(true)}>New Request</Button>
            </div>
            <ListGroup variant="flush">
              {supportRequests.map((req) => (
                <ListGroup.Item key={req.id} className="border rounded mb-2 p-3 shadow-sm">
                  <div className="d-flex justify-content-between align-items-center" onClick={() => setExpandedId(expandedId === req.id ? null : req.id)} style={{cursor:'pointer'}}>
                    <div>
                      <span className="fw-bold me-2">{new Date(req.queryDate).toLocaleDateString()}</span>
                      <Badge bg={req.status === 'ANSWERED' ? 'success' : 'warning'}>{req.status}</Badge>
                    </div>
                    <span>{expandedId === req.id ? '▲' : '▼'}</span>
                  </div>
                  <Collapse in={expandedId === req.id}>
                    <div className="mt-3 bg-light p-3 rounded">
                      <p className="small text-uppercase fw-bold text-muted mb-1">Your Question:</p>
                      <p>{req.question}</p>
                      {req.response && (
                        <div className="mt-2 border-top pt-2">
                          <p className="small text-uppercase fw-bold text-success mb-1">Answer:</p>
                          <p className="mb-0">{req.response}</p>
                        </div>
                      )}
                    </div>
                  </Collapse>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card>
        </Tab>

        {/* TAB: ACCOUNT */}
        <Tab eventKey="account" title="Account">
          <Card className="p-4 border-0 shadow-sm">
            <h4 className="fw-bold mb-4">Account Settings</h4>
            {accountErrors.server && <div className="alert alert-danger">{accountErrors.server}</div>}
            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>First Name</Form.Label>
                    <Form.Control name="firstName" value={accountData.firstName} onChange={handleAccountChange} isInvalid={!!accountErrors.firstName} />
                    <Form.Control.Feedback type="invalid">{accountErrors.firstName}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Last Name</Form.Label>
                    <Form.Control name="lastName" value={accountData.lastName} onChange={handleAccountChange} isInvalid={!!accountErrors.lastName} />
                    <Form.Control.Feedback type="invalid">{accountErrors.lastName}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label>Username</Form.Label>
                <Form.Control name="username" value={accountData.username} onChange={handleAccountChange} isInvalid={!!accountErrors.username} />
                <Form.Control.Feedback type="invalid">{accountErrors.username}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control name="email" type="email" value={accountData.email} onChange={handleAccountChange} isInvalid={!!accountErrors.email} />
                <Form.Control.Feedback type="invalid">{accountErrors.email}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Phone (XXX-XXX-XXX)</Form.Label>
                <Form.Control name="phoneNumber" value={accountData.phoneNumber} onChange={handleAccountChange} isInvalid={!!accountErrors.phoneNumber} />
                <Form.Control.Feedback type="invalid">{accountErrors.phoneNumber}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-4">
                <Form.Label>New Password (optional)</Form.Label>
                <Form.Control name="password" type="password" value={accountData.password} onChange={handleAccountChange} isInvalid={!!accountErrors.password} placeholder="••••••" />
                <Form.Control.Feedback type="invalid">{accountErrors.password}</Form.Control.Feedback>
              </Form.Group>
              <div className="d-flex justify-content-between">
                <Button variant="primary" onClick={handleUpdateAccount} disabled={Object.values(accountErrors).some(x => x !== null)}>Update Profile</Button>
                <Button variant="outline-danger" onClick={() => setShowDeleteModal(true)}>Delete Account</Button>
              </div>
            </Form>
          </Card>
        </Tab>
      </Tabs>

      {/* MODAL: CREATE AD */}
      <Modal show={showAdModal} onHide={() => setShowAdModal(false)} centered size="lg">
        <Modal.Header closeButton><Modal.Title>New Real Estate Ad</Modal.Title></Modal.Header>
        <Modal.Body>
          {adErrors.server && <div className="alert alert-danger">{adErrors.server}</div>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control name="title" value={adForm.title} onChange={handleAdChange} isInvalid={!!adErrors.title} />
              <Form.Control.Feedback type="invalid">{adErrors.title}</Form.Control.Feedback>
            </Form.Group>
            <Row>
              <Col md={6}><Form.Group className="mb-3">
                <Form.Label>Price (KM)</Form.Label>
                <Form.Control type="number" name="price" value={adForm.price} onChange={handleAdChange} isInvalid={!!adErrors.price} />
                <Form.Control.Feedback type="invalid">{adErrors.price}</Form.Control.Feedback>
              </Form.Group></Col>
              <Col md={6}><Form.Group className="mb-3">
                <Form.Label>Location</Form.Label>
                <Form.Control name="location" value={adForm.location} onChange={handleAdChange} isInvalid={!!adErrors.location} />
                <Form.Control.Feedback type="invalid">{adErrors.location}</Form.Control.Feedback>
              </Form.Group></Col>
            </Row>
            <Row>
              <Col md={6}><Form.Group className="mb-3">
                <Form.Label>Area (m²)</Form.Label>
                <Form.Control type="number" name="area" value={adForm.area} onChange={handleAdChange} isInvalid={!!adErrors.area} />
                <Form.Control.Feedback type="invalid">{adErrors.area}</Form.Control.Feedback>
              </Form.Group></Col>
              <Col md={6}><Form.Group className="mb-3">
                <Form.Label>Year Built</Form.Label>
                <Form.Control type="number" name="yearBuilt" value={adForm.yearBuilt} onChange={handleAdChange} isInvalid={!!adErrors.yearBuilt} />
                <Form.Control.Feedback type="invalid">{adErrors.yearBuilt}</Form.Control.Feedback>
              </Form.Group></Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={3} name="description" value={adForm.description} onChange={handleAdChange} isInvalid={!!adErrors.description} />
              <Form.Control.Feedback type="invalid">{adErrors.description}</Form.Control.Feedback>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={handleCreateAd} disabled={Object.values(adErrors).some(x => x !== null) || !adForm.title || !adForm.price}>Publish Ad</Button>
        </Modal.Footer>
      </Modal>

      {/* MODAL: SUPPORT */}
      <Modal show={showSupportModal} onHide={() => setShowSupportModal(false)} centered>
        <Modal.Header closeButton><Modal.Title>Support Request</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Your Question</Form.Label>
            <Form.Control as="textarea" rows={4} value={supportForm} onChange={handleSupportChange} isInvalid={!!supportError} placeholder="Describe your issue..." />
            <Form.Control.Feedback type="invalid">{supportError}</Form.Control.Feedback>
            <div className="text-end mt-1 small text-muted">{supportForm.length}/500</div>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={handleCreateSupportRequest} disabled={!!supportError || !supportForm.trim()}>Send Request</Button>
        </Modal.Footer>
      </Modal>

      {/* MODAL: DELETE */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton><Modal.Title className="text-danger">Delete Account</Modal.Title></Modal.Header>
        <Modal.Body>This action is permanent. Are you sure?</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDeleteAccount}>Delete Permanently</Button>
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
};

export default UserDashboard;