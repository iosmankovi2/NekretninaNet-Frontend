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
  Collapse
} from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import { useLocation, useNavigate } from 'react-router-dom';
import api, { getUserIdFromToken, getUsernameFromToken } from '../api/api'


const nameRegex = /^[A-Za-zČĆŽŠĐčćžšđ -]+$/;
const usernameRegex = /^[A-Za-z0-9._]{4,15}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\d{3}-\d{3}-\d{3}$/;
const titleRegex = /^[A-Za-z0-9 čćžšđČĆŽŠĐ]+$/;
const locationRegex = /^[A-Za-z0-9. čćžšđČĆŽŠĐ]+$/;
const descriptionRegex = /^[A-Za-z0-9 .,!?\-()čćžšđČĆŽŠĐ\n\r]*$/;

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

  const [supportForm, setSupportForm] = useState("");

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


  /* ================= LOAD DATA ================= */
  useEffect(() => {
    // 1. Funkcija za account podatke
    const fetchAccount = async () => {
      try {
        const res = await api.get(`/user/account`);
        setAccountData({
          firstName: res.data.firstName || '',
          lastName: res.data.lastName || '',
          username: res.data.username || '',
          email: res.data.email || '',
          phoneNumber: res.data.phoneNumber || '',
          address: res.data.address || '',
          password: ''
        });
      } catch (err) {
        console.error("Error fetching account:", err);
      }
    };

    // 2. Funkcija za oglase - SADA POGAĐA ISPRAVAN ENDPOINT
    const fetchAds = async () => {
      try {
        console.log("Fetching ads for current user...");
        const res = await api.get('/real-estates/user');
        console.log("Ads received:", res.data);
        setAds(res.data);
      } catch (err) {
        console.error("Error fetching ads:", err);
        setAds([]);
      }
    };

    // 3. Funkcija za support upite
    const fetchSupport = async () => {
      try {
        const res = await api.get(`/user/support-requests`);
        setSupportRequests(res.data);
      } catch (err) {
        console.error("Error fetching support requests:", err);
        setSupportRequests([]);
      }
    };

    // Pokrećemo sve
    fetchAccount();
    fetchAds();
    fetchSupport();
  }, []);

  /* ================= AD HANDLERS ================= */
  const handleAdChange = (e) => {
    setAdForm({
      ...adForm,
      [e.target.name]: e.target.value,
    });
  };

  const validateAd = () => {
  const newErrors = {};

  // Title: @NotBlank, @Size(max=100), @Pattern
  if (!adForm.title || !adForm.title.trim()) {
    newErrors.title = 'Title cannot be blank';
  } else if (adForm.title.length > 100) {
    newErrors.title = 'Title cannot exceed 100 characters';
  } else if (!titleRegex.test(adForm.title)) {
    newErrors.title = 'Title can contain letters, numbers, and spaces';
  }

  // Price: @NotNull, @Positive, @Max(10,000,000)
  if (adForm.price === '' || adForm.price === null) {
    newErrors.price = 'Price cannot be null';
  } else {
    const priceNum = Number(adForm.price);
    if (priceNum <= 0) {
      newErrors.price = 'Price must be positive';
    } else if (priceNum > 10000000) {
      newErrors.price = 'Price cannot exceed 10,000,000';
    }
  }

  // Location: @NotBlank, @Size(max=50), @Pattern
  if (!adForm.location || !adForm.location.trim()) {
    newErrors.location = 'Location cannot be blank';
  } else if (adForm.location.length > 50) {
    newErrors.location = 'Location cannot exceed 50 characters';
  } else if (!locationRegex.test(adForm.location)) {
    newErrors.location = 'Location can contain letters, numbers, spaces and dots';
  }

  // Area: @Positive, @Max(10,000)
  if (adForm.area) {
    const areaNum = Number(adForm.area);
    if (areaNum <= 0) {
      newErrors.area = 'Area must be positive';
    } else if (areaNum > 10000) {
      newErrors.area = 'Area cannot exceed 10,000 m²';
    }
  }

  // Year Built: @Min(0), @Max(9999)
  if (adForm.yearBuilt !== '' && adForm.yearBuilt !== null) {
    const yearNum = Number(adForm.yearBuilt);
    if (yearNum < 0) {
      newErrors.yearBuilt = 'Year built cannot be negative';
    } else if (yearNum > 9999) {
      newErrors.yearBuilt = 'Year built cannot exceed 9999';
    }
  }

  // Description: @Size(max=550), @Pattern
  if (adForm.description) {
    if (adForm.description.length > 550) {
      newErrors.description = 'Description cannot exceed 550 characters';
    } else if (!descriptionRegex.test(adForm.description)) {
      newErrors.description = 'Description contains invalid characters';
    }
  }

  setAdErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};


const handleCreateAd = async () => {
  if (!validateAd()) return;

  const payload = {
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
    // Provera pre slanja (isto što radi i backend)
    if (!supportForm.trim()) {
      alert("Please enter your question.");
      return;
    }

    const res = await api.post(
      `/user/support-request`,
      supportForm, // Šaljemo samo string
      { headers: { 'Content-Type': 'text/plain' } } // Ovo rešava Error 400
    );

    // Backend vraća SupportRequestDTO, dodajemo ga u listu
    setSupportRequests(prev => [res.data, ...prev]);
    setSupportForm(""); // Resetujemo na prazan string
    setShowSupportModal(false);
    alert('Support request sent!');
  } catch (err) {
    console.error("Error:", err.response?.data);
    alert(err.response?.data || 'Failed to send support request');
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

  const handleLogout = async () => {
      try {
        await api.post('/auth/logout');
      } 
      catch (error) {
        console.error("Logout error:", error);
      }
       finally {
        localStorage.clear();
        sessionStorage.clear();
        navigate('/login');
      }
  };

  const handleUpdateAccount = async () => {
    try {

      if (!validateAccount()) return;

      // Uzimamo trenutni username iz tokena pre nego što ga promenimo
      const currentUsername = getUsernameFromToken();


      const payload = {
        firstName: accountData.firstName,
        lastName: accountData.lastName,
        username: accountData.username,
        email: accountData.email,
        phoneNumber: accountData.phoneNumber,
        address: accountData.address
      };

      if (accountData.password && accountData.password.trim() !== '') {
        payload.password = accountData.password;
      }

      await api.patch(`/user/account`, payload);

      // --- DODATNA LOGIKA ZA USERNAME ---
      if (payload.username !== currentUsername) {
        alert('Account updated successfully. Please log in again.');

        await handleLogout();
        return;               
      }

      // nakon update-a ponovo povuci podatke
      const res = await api.get(`/user/account`);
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
      await api.delete(`/user/account`);
      await handleLogout();

      alert('Your account has been deleted.');
      navigate('/login');
    } 
    catch {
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
                  onClick={() => navigate(`/real-estates/${ad.id}`)}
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
              <ListGroup variant="flush">
                {/* Zamijenite ListGroup.Item unutar supportRequests.map ovim blokom: */}

                  {supportRequests.map((req, index) => (
                    <ListGroup.Item
                      key={req.id}
                      action
                      onClick={() => toggleExpand(req.id)}
                      className="mb-2 border rounded shadow-sm"
                    >
                      {/* GLAVNI RED: Prikazuje datum i status */}
                      <div className="d-flex justify-content-between align-items-center py-1">
                        <div className="d-flex align-items-center">
                          <span className="text-muted me-3 small">#{index + 1}</span>
                          <strong className="text-dark">
                            {req.queryDate ? new Date(req.queryDate).toLocaleDateString() : 'No date'}
                          </strong>

                        </div>

                        <div className="d-flex align-items-center">
                          <Badge 
                            bg={req.status === 'ANSWERED' ? 'success' : 'warning'} 
                            className="px-3 py-2 me-2"
                          >
                            {req.status}
                          </Badge>
                          <span 
                            style={{ 
                              transition: 'transform 0.3s ease', 
                              transform: expandedId === req.id ? 'rotate(180deg)' : 'rotate(0deg)' 
                            }}
                          >
                            ▼
                          </span>
                        </div>
                      </div>

                      {/* PROŠIRENI DIO */}
                      <Collapse in={expandedId === req.id}>
                        <div>
                          <div className="mt-3 p-3 bg-light rounded border-top">
                            
                            {/* 1. VAŠE PITANJE - Uvijek se prikazuje */}
                            <div className="mb-3">
                              <label className="text-muted small fw-bold text-uppercase d-block mb-1">Your Question:</label>
                              <p className="mb-0 text-dark fw-medium" style={{ whiteSpace: 'pre-wrap' }}>
                                {req.question}
                              </p>
                            </div>

                            {/* 2. ODGOVOR - Prikazuje se SAMO ako req.response postoji */}
                            {req.response && (
                              <div className="pt-3 border-top border-success-subtle">
                                <label className="text-success small fw-bold text-uppercase d-block mb-1">Support Answer:</label>
                                <div className="p-2 rounded bg-white border-start border-success border-3 shadow-sm">
                                  <p className="mb-0 text-dark">{req.response}</p>
                                </div>
                              </div>
                            )}

                          </div>
                        </div>
                      </Collapse>                      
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
            <Form.Group>
              <Form.Label>Your Question</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                placeholder="Type your question here..."
                value={supportForm} // Veza sa string state-om
                onChange={(e) => setSupportForm(e.target.value)}
                isInvalid={supportForm.length > 500}
              />
              <Form.Control.Feedback type="invalid">
                Question cannot exceed 500 characters.
              </Form.Control.Feedback>
              <small className="text-muted">
                {supportForm.length}/500 characters
              </small>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSupportModal(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleCreateSupportRequest}
            disabled={!supportForm || !supportForm.trim() || supportForm.length > 500}
          >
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
