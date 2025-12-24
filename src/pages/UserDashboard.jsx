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
const nameRegex = /^[A-Za-zČĆŽŠĐčćžšđ -]+$/;
const usernameRegex = /^[A-Za-z0-9._]{4,15}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\d{3}-\d{3}-\d{3}$/;
const titleRegex = /^[A-Za-z0-9 ]+$/;
const locationRegex = /^[A-Za-z0-9. ]+$/;
const descriptionRegex = /^[A-Za-z0-9 ._?-]*$/;

const UserDashboard = () => {
  const [errors, setErrors] = useState({});
const [adErrors, setAdErrors] = useState({});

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
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phoneNumber: '',
    address: '',
    password: ''
  });

const adFields = [
  { label: 'Title', name: 'title', type: 'text' },
  { label: 'Location', name: 'location', type: 'text' },
  { label: 'Price', name: 'price', type: 'number' },
  { label: 'Area', name: 'area', type: 'number' },
  { label: 'Year Built', name: 'yearBuilt', type: 'number' },
];

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const userId = localStorage.getItem('userId'); // backend ga vraća nakon login-a

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    if (!userId) return;


api.get(`/user/real-estates/${userId}`)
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
          firstName: res.data.firstName || '',
          lastName: res.data.lastName || '',
          username: res.data.username || '',
          email: res.data.email || '',
          phoneNumber: res.data.phoneNumber || '',
          address: res.data.address || '',
          password: ''
        });

      })
      .catch(() => { });

  }, [userId]);

  /* ================= AD HANDLERS ================= */
  const handleAdChange = (e) => {
    setAdForm({
      ...adForm,
      [e.target.name]: e.target.value,
    });
  };

  const validateAd = () => {
  const newErrors = {};

  if (!adForm.title.trim()) {
    newErrors.title = 'Title cannot be blank';
  } else if (adForm.title.length > 100) {
    newErrors.title = 'Max 100 characters';
  } else if (!titleRegex.test(adForm.title)) {
    newErrors.title = 'Only letters, numbers and spaces allowed';
  }

  if (!adForm.price) {
    newErrors.price = 'Price is required';
  } else if (adForm.price <= 0) {
    newErrors.price = 'Price must be positive';
  } else if (adForm.price > 1_000_000_000) {
    newErrors.price = 'Price is too high';
  }

  if (!adForm.location.trim()) {
    newErrors.location = 'Location cannot be blank';
  } else if (adForm.location.length > 50) {
    newErrors.location = 'Max 50 characters';
  } else if (!locationRegex.test(adForm.location)) {
    newErrors.location = 'Invalid location format';
  }

  if (adForm.area && adForm.area <= 0) {
    newErrors.area = 'Area must be positive';
  } else if (adForm.area > 10_000) {
    newErrors.area = 'Area is too large';
  }

  if (adForm.yearBuilt && (adForm.yearBuilt < 0 || adForm.yearBuilt > 9999)) {
    newErrors.yearBuilt = 'Year must be between 0 and 9999';
  }

  if (adForm.description && adForm.description.length > 550) {
    newErrors.description = 'Max 550 characters';
  } else if (
    adForm.description &&
    !descriptionRegex.test(adForm.description)
  ) {
    newErrors.description = 'Invalid characters in description';
  }

  setAdErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};
/*
  const handleCreateAd = async () => {
  if (!validateAd()) return;

  const payload = {
    userId: Number(userId),
    title: adForm.title.trim(),
    location: adForm.location.trim(),
    description: adForm.description?.trim() || null,
    price: Number(adForm.price),
    area: adForm.area ? Number(adForm.area) : null,
    yearBuilt: adForm.yearBuilt ? Number(adForm.yearBuilt) : null,
  };

  try {
    const res = await api.post(`/real-estates`, payload);

    setAds(prev => [res.data, ...prev]);
    resetAdForm();
    setShowAdModal(false);

  } catch (err) {
    console.error(err.response?.data);
    alert(
      err.response?.data?.message || 'Failed to create ad'
    );
  }
};
*/

const handleCreateAd = async () => {
  if (!validateAd()) return;

  // Obavezno provjeri imamo li userId u localStorage
  if (!userId) {
    alert("Greška: Korisnik nije prijavljen (nema User ID-a).");
    return;
  }

  const payload = {
    userId: Number(userId), // <--- OVO JE KLJUČNO: Dodajemo ID korisnika
    title: adForm.title.trim(),
    location: adForm.location.trim(),
    description: adForm.description?.trim() || null,
    price: Number(adForm.price),
    area: adForm.area ? Number(adForm.area) : null,
    yearBuilt: adForm.yearBuilt ? Number(adForm.yearBuilt) : null,
  };

  try {
    const res = await api.post(`/real-estates`, payload);

    setAds(prev => [res.data, ...prev]);
    resetAdForm();
    setShowAdModal(false);
    alert("Oglas uspješno kreiran!");

  } catch (err) {
    console.error("Greška sa servera:", err.response?.data);
    
    // Ako backend vrati specifične greške po poljima, prikaži ih
    if (err.response?.data?.errors) {
      const msg = Object.entries(err.response.data.errors)
        .map(([field, error]) => `${field}: ${error}`)
        .join("\n");
      alert("Validacija nije prošla:\n" + msg);
    } else {
      alert(err.response?.data?.message || 'Neuspješno kreiranje oglasa');
    }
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

  const validateAccount = () => {
    const newErrors = {};

    if (!accountData.firstName.trim() || !nameRegex.test(accountData.firstName)) {
      newErrors.firstName = 'Only letters and spaces allowed';
    }

    if (!accountData.lastName.trim() || !nameRegex.test(accountData.lastName)) {
      newErrors.lastName = 'Only letters and spaces allowed';
    }

    if (!usernameRegex.test(accountData.username)) {
      newErrors.username = '4–15 chars, letters, numbers, . and _';
    }

    if (!emailRegex.test(accountData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (
      accountData.phoneNumber &&
      !phoneRegex.test(accountData.phoneNumber)
    ) {
      newErrors.phoneNumber = 'Format: XXX-XXX-XXX';
    }

    if (
      accountData.password &&
      accountData.password.length < 6
    ) {
      newErrors.password = 'Minimum 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdateAccount = async () => {
    try {

      if (!validateAccount()) return;



      const payload = {
        firstName: accountData.firstName,
        lastName: accountData.lastName,
        username: accountData.username,
        email: accountData.email,
        phoneNumber: accountData.phoneNumber,
        address: accountData.address
      };

      if (accountData.password.trim() !== '') {
        payload.password = accountData.password;
      }

      await api.patch(`/user/account/${userId}`, payload);

      // nakon update-a ponovo povuci podatke
      const res = await api.get(`/user/account/${userId}`);
      setAccountData({
        firstName: res.data.firstName || '',
        lastName: res.data.lastName || '',
        username: res.data.username || '',
        email: res.data.email || '',
        phoneNumber: res.data.phoneNumber || '',
        address: res.data.address || '',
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
const isAdFormValid =
  adForm.title.trim() &&
  adForm.price &&
  adForm.location.trim() &&
  Object.keys(adErrors).length === 0;

  const resetAdForm = () => {
  setAdForm({
    title: '',
    price: '',
    location: '',
    area: '',
    yearBuilt: '',
    description: '',
  });
  setAdErrors({});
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
                <Form.Label>First name</Form.Label>
                <Form.Control
                  name="firstName"
                  value={accountData.firstName}
                  onChange={handleAccountChange}
                  isInvalid={!!errors.firstName}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.firstName}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Last name</Form.Label>
                <Form.Control
                  name="lastName"
                  value={accountData.lastName}
                  onChange={handleAccountChange}
                  isInvalid={!!errors.lastName}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.lastName}
                </Form.Control.Feedback>

              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Username</Form.Label>
                <Form.Control
                  name="username"
                  value={accountData.username}
                  onChange={handleAccountChange}
                  isInvalid={!!errors.username}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.username}
                </Form.Control.Feedback>

              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  name="email"
                  type="email"
                  value={accountData.email}
                  onChange={handleAccountChange}
                  isInvalid={!!errors.email}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.email}
                </Form.Control.Feedback>
              </Form.Group>


              <Form.Group className="mb-3">
                <Form.Label>Phone number</Form.Label>
                <Form.Control
                  name="phoneNumber"
                  value={accountData.phoneNumber}
                  onChange={handleAccountChange}
                  isInvalid={!!errors.phoneNumber}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.phoneNumber}
                </Form.Control.Feedback>

              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Address</Form.Label>
                <Form.Control
                  name="address"
                  value={accountData.address}
                  onChange={handleAccountChange}
                />
              </Form.Group>

              {/* NOVA ŠIFRA – PRAZNO POLJE */}
              <Form.Group className="mb-4">
                <Form.Label>New password</Form.Label>
                <Form.Control
                  name="password"
                  type="password"
                  placeholder="Leave empty if you don't want to change it"
                  value={accountData.password}
                  onChange={handleAccountChange}
                  isInvalid={!!errors.password}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.password}
                </Form.Control.Feedback>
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
      <Modal show={showAdModal} onHide={() => { resetAdForm(); setShowAdModal(false)}} centered>
        <Modal.Header closeButton>
          <Modal.Title>Create Real Estate Ad</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
           {adFields.map(({ label, name, type }) => (
  <Form.Group className="mb-3" key={name}>
    <Form.Label>{label}</Form.Label>
    <Form.Control
      name={name}
      type={type}
      value={adForm[name]}
      onChange={handleAdChange}
      isInvalid={!!adErrors[name]}
    />
    <Form.Control.Feedback type="invalid">
      {adErrors[name]}
    </Form.Control.Feedback>
  </Form.Group>
))}

           <Form.Group className="mt-3">
  <Form.Label>Description</Form.Label>
  <Form.Control
    as="textarea"
    rows={3}
    name="description"
    value={adForm.description}
    onChange={handleAdChange}
    isInvalid={!!adErrors.description}
  />
  <Form.Control.Feedback type="invalid">
    {adErrors.description}
  </Form.Control.Feedback>
</Form.Group>

          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
  variant="secondary"
  onClick={() => {
    resetAdForm();
    setShowAdModal(false);
  }}
>
  Cancel
</Button>

         <Button
  type="button"
  onClick={handleCreateAd}
  //disabled={!isAdFormValid}
>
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
