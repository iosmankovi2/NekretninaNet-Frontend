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
} from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/api';

const UserDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const activeTab =
    new URLSearchParams(location.search).get('tab') || 'ads';

  /* ================= STATE ================= */
  const [ads, setAds] = useState([]);
  const [showAdModal, setShowAdModal] = useState(false);

  const [supportRequests, setSupportRequests] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [showSupportModal, setShowSupportModal] = useState(false);

  const [supportForm, setSupportForm] = useState({
    subject: '',
    message: '',
  });

  const [adForm, setAdForm] = useState({
    title: '',
    price: '',
    location: '',
    area: '',
    yearBuilt: '',
    description: '',
  });

  const [accountData, setAccountData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: ''
  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const userId = localStorage.getItem('userId'); // backend ga vraća nakon login-a

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    if (!userId) return;

    // === MY ADS ===
    api.get(`/user/ads/${userId}`)
      .then(res => setAds(res.data))
      .catch(() => setAds([]));

    // === SUPPORT REQUESTS ===
    api.get(`/user/support-request/${userId}`)
      .then(res => setSupportRequests(res.data))
      .catch(() => setSupportRequests([]));

    // === ACCOUNT DATA ===
    api.get(`/user/account/${userId}`)
  .then(res => {
    setAccountData({
     fullName: res.data.fullName || '',
      email: res.data.email || '',
      phone: res.data.phone || '',
      password: '' // uvijek prazno
    });
  })
  .catch(() => {});

  }, [userId]);

  /* ================= AD HANDLERS ================= */
  const handleAdChange = (e) => {
    setAdForm({
      ...adForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateAd = async () => {
    try {
      const res = await api.post(`/user/ads/${userId}`, adForm);
      setAds(prev => [res.data, ...prev]);
      setShowAdModal(false);
      setAdForm({
        title: '',
        price: '',
        location: '',
        area: '',
        yearBuilt: '',
        description: '',
      });
    } catch {
      alert('Failed to create ad');
    }
  };

  /* ================= SUPPORT ================= */
  const handleCreateSupportRequest = async () => {
    try {
      const res = await api.post(
        `/user/support-request/${userId}`,
        supportForm
      );

      setSupportRequests(prev => [res.data, ...prev]);
      setSupportForm({ subject: '', message: '' });
      setShowSupportModal(false);
    } catch {
      alert('Failed to send support request');
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  /* ================= ACCOUNT ================= */
  const handleAccountChange = (e) => {
    setAccountData({
      ...accountData,
      [e.target.name]: e.target.value,
    });
  };

 const handleUpdateAccount = async () => {
  try {
    const payload = {
      fullName: accountData.fullName,
      email: accountData.email,
      phone: accountData.phone,
    };

    if (accountData.password.trim() !== '') {
      payload.password = accountData.password;
    }

   await api.patch(`/user/account/${userId}`, payload);

// nakon update-a ponovo povuci podatke
const res = await api.get(`/user/account/${userId}`);
setAccountData({
  fullName: res.data.fullName,
  email: res.data.email,
  phone: res.data.phone,
  password: ''
});


    alert('Account updated successfully');
    setAccountData(prev => ({ ...prev, password: '' }));
  } catch {
    alert('Failed to update account');
  }
};


  const handleDeleteAccount = async () => {
    try {
      await api.delete(`/users/account/${userId}`);
      localStorage.clear();
      navigate('/');
    } catch {
      alert('Failed to delete account');
    }
  };

  /* ================= UI ================= */
  return (
    <DashboardLayout role="USER">
      <Tabs activeKey={activeTab} className="mb-3 shadow-sm">

        {/* ================= MY ADS ================= */}
        <Tab eventKey="ads" title="My Ads">
          <Card className="p-4 shadow-sm">
            <div className="d-flex justify-content-between mb-4">
              <h4>My Real Estate Ads</h4>
              <Button onClick={() => setShowAdModal(true)}>
                + Create New Ad
              </Button>
            </div>

            {ads.length === 0 ? (
              <p className="text-muted">No ads available.</p>
            ) : (
              ads.map(ad => (
                <Card
                  key={ad.id}
                  className="p-3 mb-2 shadow-sm"
                  onClick={() => navigate(`/real-estate/${ad.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <h5>{ad.title}</h5>
                  <small className="text-muted">{ad.location}</small>
                </Card>
              ))
            )}
          </Card>
        </Tab>

        {/* ================= REQUESTS & SUPPORT ================= */}
        <Tab eventKey="requests" title="Requests & Support">
          <Card className="p-4 shadow-sm">
            <div className="d-flex justify-content-between mb-3">
              <h4>Requests & Support</h4>
              <Button onClick={() => setShowSupportModal(true)}>
                + New Support Request
              </Button>
            </div>

            {supportRequests.length === 0 ? (
              <p className="text-muted">No requests submitted.</p>
            ) : (
              <ListGroup>
                {supportRequests.map(req => (
                  <ListGroup.Item
                    key={req.id}
                    action
                    onClick={() => toggleExpand(req.id)}
                    className="mb-2"
                  >
                    <div className="d-flex justify-content-between">
                      <strong>{req.subject}</strong>
                      <Badge bg={req.status === 'ANSWERED' ? 'success' : 'warning'}>
                        {req.status}
                      </Badge>
                    </div>

                    {expandedId === req.id && (
                      <div className="mt-3 small">
                        <p><strong>Message:</strong> {req.message}</p>
                        {req.answer && (
                          <p className="text-success">
                            <strong>Answer:</strong> {req.answer}
                          </p>
                        )}
                      </div>
                    )}
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </Card>
        </Tab>

        {/* ================= ACCOUNT ================= */}
        <Tab eventKey="account" title="My Account">
          <Card className="p-4 shadow-sm">
            <h4 className="mb-4">Account Management</h4>

            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  name="fullName"
                  value={accountData.fullName}
                  onChange={handleAccountChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  name="email"
                  type="email"
                  value={accountData.email}
                  onChange={handleAccountChange}
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Phone</Form.Label>
                <Form.Control
                  name="phone"
                  value={accountData.phone}
                  onChange={handleAccountChange}
                />
              </Form.Group>

              <Form.Group className="mb-4">
  <Form.Label>New Password</Form.Label>
  <Form.Control
    name="password"
    type="password"
    placeholder="Leave empty if you don't want to change it"
    value={accountData.password}
    onChange={handleAccountChange}
  />
</Form.Group>


              <div className="d-flex justify-content-between">
                <Button onClick={handleUpdateAccount}>
                  Update Account
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setShowDeleteModal(true)}
                >
                  Delete Account
                </Button>
              </div>
            </Form>
          </Card>
        </Tab>
      </Tabs>

      {/* ================= CREATE AD MODAL ================= */}
      <Modal show={showAdModal} onHide={() => setShowAdModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Create Real Estate Ad</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            {['title','location','price','area','yearBuilt'].map(field => (
              <Form.Group className="mb-3" key={field}>
                <Form.Label>{field}</Form.Label>
                <Form.Control
                  name={field}
                  type={field === 'price' || field === 'area' || field === 'yearBuilt' ? 'number' : 'text'}
                  value={adForm[field]}
                  onChange={handleAdChange}
                />
              </Form.Group>
            ))}
            <Form.Group>
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={adForm.description}
                onChange={handleAdChange}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAdModal(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreateAd}>
            Create & Publish
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ================= SUPPORT MODAL ================= */}
      <Modal show={showSupportModal} onHide={() => setShowSupportModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>New Support Request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Subject</Form.Label>
              <Form.Control
                value={supportForm.subject}
                onChange={(e) =>
                  setSupportForm({ ...supportForm, subject: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>Message</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={supportForm.message}
                onChange={(e) =>
                  setSupportForm({ ...supportForm, message: e.target.value })
                }
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSupportModal(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreateSupportRequest}>
            Send
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ================= DELETE MODAL ================= */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Account Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to permanently delete your account?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteAccount}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
};

export default UserDashboard;
