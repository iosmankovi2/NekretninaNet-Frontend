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
} from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import { useLocation } from 'react-router-dom';
import api from '../api/api';
import { Accordion, Collapse } from 'react-bootstrap';

/* ===== REGEX (Isti kao u registraciji) ===== */
const nameRegex = /^[A-Za-zČĆŽŠĐčćžšđ -]+$/;
const usernameRegex = /^[A-Za-z0-9._]{4,15}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\d{3}-\d{3}-\d{3}$/;

const SupportDashboard = () => {
  const location = useLocation();
  const activeTab =
    new URLSearchParams(location.search).get('tab') || 'zahtjevi';


  /* ================= STATE ================= */
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [requests, setRequests] = useState([]);
  const [openRow, setOpenRow] = useState(null);

  const [selected, setSelected] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [answerText, setAnswerText] = useState('');

  //const [search, setSearch] = useState({ property: '', username: '' });
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  const [searchUsername, setSearchUsername] = useState(''); // Lokalni unos

  /* ================= HELPERS ================= */
  const openModal = (type, data = null) => {
    setSelected(data);
    setModalType(type);
    setErrors({});
  };

  const closeModal = () => {
    setSelected(null);
    setModalType(null);
    setAnswerText('');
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
    } catch {
      setError('Failed to load users');
    }
  };

  const loadReviews = async (username) => {
    if (!username) {
      setReviews([]);
      setError('');
      return;
    }

    try {
      const res = await api.get('/support/reviews', {
        params: { username }
      });
      //console.log("Podaci sa backenda za korisnika " + username + ":", res.data);
      setReviews(res.data);
      setError('');
    } catch (err) {
      setReviews([]);
      setError('No reviews found for this user');
    }
  };



const loadRequests = async () => {
  try {
    const res = await api.get('/support/requests');
  
    const data = Array.isArray(res.data) ? res.data : (res.data.content || []);
    setRequests(data);
    setError(''); // Clear any previous errors
  } catch (err) {
  
    if (err.response && err.response.status === 404) {
      console.warn("Endpoint /support/requests not found. Is the URL correct?");
      setRequests([]); // Just set to empty list
    } else {
      console.error("Requests Load Error:", err);
      setError('Technical issue loading requests.');
    }
  }
};

const validateUser = () => {
  const newErrors = {};

  if (!selected.firstName?.trim()) return 'First name cannot be blank';
  else if (!nameRegex.test(selected.firstName)) return 'Only letters allowed';

  if (!selected.lastName?.trim()) return 'Last name cannot be blank';
  else if (!nameRegex.test(selected.lastName)) return 'Only letters allowed';

  if (!selected.username?.trim()) return 'Username cannot be blank';
  else if (!usernameRegex.test(selected.username)) return '4-15 chars (letters, numbers, ., _)';

  if (!selected.email?.trim()) return 'Email cannot be blank';
  else if (!emailRegex.test(selected.email)) return 'Email must be valid';

  if (selected.phoneNumber && !phoneRegex.test(selected.phoneNumber)) 
    return 'Format: XXX-XXX-XXX';

  // Lozinka se provjerava samo ako je unesena (jer je opciona pri ažuriranju)
  if (selected.password && selected.password.trim() !== '') {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,}$/;
    if (!passwordRegex.test(selected.password)) {
      return 'Min 12 chars, uppercase, lowercase and number.';
    }
  }

  return null;
};
  /* ================= USER ACTIONS ================= */
  const saveUser = async () => {
    const errorMsg = validateUser();
    if (errorMsg) {
      setErrors({ api: errorMsg });
      return;
    }

    try {
      const payload = {
        firstName: selected.firstName,
        lastName: selected.lastName,
        username: selected.username,
        email: selected.email,
        //phoneNumber: selected.phoneNumber,
        //address: selected.address,
        phoneNumber: selected.phoneNumber?.trim() === "" ? null : selected.phoneNumber,
        address: selected.address?.trim() === "" ? null : selected.address,
      };


      if (selected.password && selected.password.trim() !== '') {
        payload.password = selected.password;
      }

      await api.patch(
        `/support/regular-users-accounts/${selected.id}`,
        payload
      );

      setUsers(users.map(u =>
        u.id === selected.id
          ? {
            ...u,
            firstName: selected.firstName,
            lastName: selected.lastName,
            username: selected.username,
            email: selected.email,
            phoneNumber: selected.phoneNumber,
            address: selected.address,
          }
          : u
      ));


      closeModal();
      setErrors({});
    } 
    catch (err) {
      const msg = err.response?.data?.message || 'Failed to update user';
      setErrors({ api: msg });
    }
  };



  const deleteUser = async () => {
    try {
      await api.delete(
        `/support/regular-users-accounts/${selected.id}`
      );

      setUsers(users.filter(u => u.id !== selected.id));

      closeModal();
    } catch {
      alert('Failed to delete user');
    }
  };

  /* ================= REVIEW ACTIONS ================= */
  const deleteReview = async () => {
    try {
      await api.delete(`/support/review/${selected.id}`);
      setReviews(reviews.filter(r => r.id !== selected.id));
      closeModal();
    } catch {
      alert('Failed to delete review');
    }
  };

  /* ================= REQUEST ACTIONS ================= */
  const sendAnswer = async () => {
    setErrors({});
      // 1. Osnovna frontend validacija (isto kao na backendu)
    if (!answerText.trim()) {
      setErrors({ api: "Response must not be blank" });
      return;
    }

    if (answerText.length > 500) {
      setErrors({ api: "Response cannot be longer than 500 characters" });
      return;
    }

    // Regex provera (podudaranje sa tvojim backend Regexom)
    const responseRegex = /^[A-Za-z0-9 .,!?\-()čćžšđČĆŽŠĐ]*$/;
    if (!responseRegex.test(answerText)) {
      setErrors({ api: "Response contains invalid characters" });
      return;
    }
    
    try {
      const res = await api.patch(
        `/support/request/${selected.id}`,
        { response: answerText }
      );

      setRequests(prev =>
        prev.map(r =>
          r.id === selected.id
            ? {
              ...r,
              response: res.data.response,
              status: res.data.status
            }
            : r
        )
      );

      closeModal();
    } catch(err) {
      // Hvatanje grešaka sa backenda (npr. validacija ili 404)
      const msg = err.response?.data?.message || 'Failed to send answer';
      setErrors({ api: msg });
        alert('Failed to send answer');
    }
  };


  const sortedRequests = [...requests].sort((a, b) => {

    if (!a.response && b.response) return -1;
    if (a.response && !b.response) return 1;

    return new Date(b.queryDate) - new Date(a.queryDate);
  });



  return (
    <DashboardLayout role="SUPPORT">
      {error && <p className="text-danger">{error}</p>}

      <Tabs activeKey={activeTab} className="mb-3 shadow-sm">

        {/* ================= ACCOUNTS ================= */}
        <Tab eventKey="accounts" title="Accounts">
          <Card className="p-4 shadow-sm">
            <h4>User accounts</h4>

            <Table striped bordered hover className="mt-3">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map(u => (
                  <React.Fragment key={u.id}>
                    <tr
                      onClick={() => setOpenRow(openRow === u.id ? null : u.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>{u.id}</td>
                      <td>{u.firstName} {u.lastName}</td>
                      <td onClick={e => e.stopPropagation()}>
                        <Button
                          size="sm"
                          variant="warning"
                          onClick={() => openModal('editUser', { ...u })}
                        >
                          Update
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          className="ms-2"
                          onClick={() => openModal('deleteUser', u)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>

                    {/* DODATNE INFORMACIJE */}
                    <tr>
                      <td colSpan="3" className="p-0 border-0">
                        <Collapse in={openRow === u.id}>
                          <div className="p-3 bg-light">
                            <p><strong>Username:</strong> {u.username}</p>
                            <p><strong>Email:</strong> {u.email}</p>
                            <p><strong>Phone:</strong> {u.phoneNumber}</p>
                            <p><strong>Address:</strong> {u.address}</p>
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

        {/* ================= REVIEWS ================= */}
        <Tab eventKey="reviews" title="Reviews">
          <Card className="p-4 shadow-sm">
            <h4>Review management</h4>

            {/* SEARCH POLJE U REVIEWS TABU */}
            <Form className="d-flex gap-2 mb-3" onSubmit={(e) => {
              e.preventDefault(); // Sprečava refresh stranice
              loadReviews(searchUsername); // Poziva rutu na Enter
              }}
            >
              <Form.Control
              placeholder="Enter username and press Enter or Search..."
              value={searchUsername}
              onChange={e => setSearchUsername(e.target.value)} // Samo ažurira tekst, ne šalje API poziv
              />
            
            <Button variant="primary" onClick={() => loadReviews(searchUsername)} // Poziva rutu na klik
            >
              Search
            </Button>

          </Form>

            {/* PORUKE */}
            {!searchUsername && (
              <p className="text-muted">
                Enter username to search for reviews.
              </p>
            )}

            {searchUsername && reviews.length === 0 && (
              <p className="text-muted">
                No reviews found for this user.
              </p>
            )}

            {/* TABELA */}
            {reviews.length > 0 && (
              <Table striped bordered hover className="mt-3">
                <thead>
                  <tr>
                    {/* ID je uklonjen, Username je uklonjen */}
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
                    {/* Rating sa zvjezdicom */}
                    <td>
                      <span className="fw-bold text-warning">{r.rating} ★</span>
                      </td>
          
                    {/* Komentar */}
                    <td>{r.comment}</td>

                    {/* Datum formatiran na lokalni način */}
                    <td>{r.date ? new Date(r.date).toLocaleDateString() : '-'}</td>
                    
                    
                    {/* Status sa Badge-om za bolju preglednost */}
                    <td>
                      <Badge bg={r.status === 'ACTIVE' ? 'success' : 'secondary'}>
                        {r.status}
                      </Badge>
                    </td>

                    {/* Dugme za brisanje */}
                    <td>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => openModal('deleteReview', r)}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody></Table>
            )}
          </Card>
        </Tab>


        {/* ================= REQUESTS ================= */}
        <Tab eventKey="requests" title="Support & Requests">
          <Card className="p-4 shadow-sm">
            <h4>Support & Requests</h4>
            {sortedRequests.length === 0 && (
              <p className="text-muted">No support requests.</p>
            )}
            <Table striped bordered hover>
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
                    <tr
                      onClick={() => setOpenRow(openRow === r.id ? null : r.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>{r.user?.username}</td>
                      <td>{r.queryDate ? new Date(r.queryDate).toLocaleDateString() : '-'}</td>
                      <td>
                        <Badge bg={r.status === 'ANSWERED' ? 'success' : 'warning'}>
                          {r.status}
                        </Badge>

                      </td>
                      <td>
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            openModal('answer', r);
                          }}
                        >
                          Answer
                        </Button>
                      </td>
                    </tr>

                    {/* PROŠIRENI DIO */}
                    <tr>
                      <td colSpan="5" className="p-0 border-0">
                        <Collapse in={openRow === r.id}>
                          <div className="p-3 bg-light">
                            <p><strong>Question:</strong> {r.question}</p>
                            <p><strong>Status:</strong> {r.status}</p>

                            <hr />

                            {r.response && (
                              <>
                                <p><strong>Answer:</strong></p>
                                <p>{r.response}</p>
                              </>
                            )}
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

      {/* ================= MODALS ================= */}
      <Modal show={modalType === 'editUser'} onHide={closeModal} centered>
        <Modal.Header closeButton><Modal.Title>Edit User</Modal.Title></Modal.Header>
        <Modal.Body>
          {/* JEDNO MJESTO ZA SVE GREŠKE (Validacija + API) */}
    {errors.api && (
      <div className="alert alert-danger py-2">
        {errors.api}
      </div>
    )}

          {selected && (
            <Form>
              <Form.Label>First name</Form.Label>
              <Form.Control
                className="mb-2"
                value={selected.firstName || ''}
                onChange={e =>
                  setSelected({ ...selected, firstName: e.target.value })
                }
              />

              <Form.Label>Last name</Form.Label>
              <Form.Control
                className="mb-2"
                value={selected.lastName || ''}
                onChange={e =>
                  setSelected({ ...selected, lastName: e.target.value })
                }
              />

              <Form.Label>Username</Form.Label>
              <Form.Control
                className="mb-2"
                value={selected.username || ''}
                onChange={e =>
                  setSelected({ ...selected, username: e.target.value })
                }
              />

              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                className="mb-2"
                value={selected.email || ''}
                onChange={e =>
                  setSelected({ ...selected, email: e.target.value })
                }
              />

              <Form.Label>Phone number</Form.Label>
              <Form.Control
                className="mb-2"
                value={selected.phoneNumber || ''}
                onChange={e =>
                  setSelected({ ...selected, phoneNumber: e.target.value })
                }
              />

              <Form.Label>Address</Form.Label>
              <Form.Control
                className="mb-2"
                value={selected.address || ''}
                onChange={e =>
                  setSelected({ ...selected, address: e.target.value })
                }
              />

              <Form.Label>New password</Form.Label>
              <Form.Control
                type="password"
                className="mb-2"
                value={selected.password || ''}
                onChange={e =>
                  setSelected({ ...selected, password: e.target.value })
                }
              />

            </Form>



          )}
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={saveUser}>Save</Button>
        </Modal.Footer>
      </Modal>

      <Modal show={modalType === 'deleteUser' || modalType === 'deleteReview'}
        onHide={closeModal} centered>
        <Modal.Header closeButton><Modal.Title>Confirm delete</Modal.Title></Modal.Header>
        <Modal.Body>
          Are you sure you want to delete user <strong>{selected?.username}</strong>?
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>Cancel</Button>
          <Button variant="danger"
            onClick={modalType === 'deleteUser' ? deleteUser : deleteReview}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={modalType === 'answer'} onHide={closeModal} centered>
        <Modal.Header closeButton><Modal.Title>Answer request</Modal.Title></Modal.Header>
        <Modal.Body>
          {/* DODAJ OVO OVDJE */}
          {errors.api && (
            <div className="alert alert-danger py-2">{errors.api}</div>
          )}
          
          <p><strong>Question:</strong> {selected?.question}</p>
          <Form.Control as="textarea" rows={4}
            value={answerText}
            onChange={e => setAnswerText(e.target.value)} />
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={sendAnswer}>Send</Button>
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
};

export default SupportDashboard;
