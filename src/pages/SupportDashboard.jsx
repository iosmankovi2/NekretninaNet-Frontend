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

  const [search, setSearch] = useState({ property: '', username: '' });
  const [error, setError] = useState('');

  /* ================= HELPERS ================= */
  const openModal = (type, data = null) => {
    setSelected(data);
    setModalType(type);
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
      return;
    }

    try {
      const res = await api.get('/support/reviews', {
        params: { username }
      });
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
      setRequests(res.data);
    } catch {
      setError('Failed to load requests');
    }
  };

  /* ================= USER ACTIONS ================= */
  const saveUser = async () => {
    try {
      await api.patch(
        `/support/regular-users-accounts/${selected.id}`,
        {
          firstName: selected.firstName,
          lastName: selected.lastName,
          email: selected.email
        }
      );


      setUsers(users.map(u =>
        u.id === selected.id ? { ...u, ...selected } : u
      ));

      closeModal();
    } catch {
      alert('Failed to update user');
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
    try {
      const res = await api.patch(
        `/support/request/${selected.id}`,
        { response: answerText }
      );

      setRequests(
        sortedRequests.map(r =>
          r.id === selected.id ? res.data : r
        )
      );
      closeModal();
    } catch {
      alert('Failed to send answer');
    }
  };




  const sortedRequests = [...requests].sort((a, b) => {

    if (a.response && !b.response) return -1;
    if (!a.response && b.response) return 1;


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
                  <th>Username</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.username}</td>
                    <td>{u.firstName} {u.lastName}</td>
                    <td>{u.email}</td>
                    <td>
                      <Button size="sm" variant="warning"
                        onClick={() => openModal('editUser', { ...u })}>
                        Update
                      </Button>
                      <Button size="sm" variant="danger"
                        onClick={() => openModal('deleteUser', u)}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </Table>
          </Card>
        </Tab>

        {/* ================= REVIEWS ================= */}
        <Tab eventKey="recenzije" title="Reviews">
          <Card className="p-4 shadow-sm">
            <h4>Review management</h4>

            <Form className="d-flex gap-2 mb-3">
              <Form.Control
                placeholder="Property name"
                value={search.property}
                onChange={e => setSearch({ ...search, property: e.target.value })}
              />
              <Form.Control
                placeholder="Username"
                value={search.username}
                onChange={e => {
                  const value = e.target.value;
                  setSearch({ ...search, username: value });
                  loadReviews(value);
                }}
              />

            </Form>

            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Property</th>
                  <th>User</th>
                  <th>Comment</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map(r => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.property}</td>
                    <td>{r.username}</td>
                    <td>{r.comment}</td>
                    <td>
                      <Button size="sm" variant="danger"
                        onClick={() => openModal('deleteReview', r)}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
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
                  <th>ID</th>
                  <th>User</th>
                  <th>Question</th>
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
                      <td>{r.id}</td>
                      <td>{r.user?.username}</td>
                      <td>{r.question}</td>
                      <td>
                        <Badge bg={r.response ? 'success' : 'warning'}>
                          {r.response ? 'ANSWERED' : 'PENDING'}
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
                            <p><strong>Created at:</strong> {new Date(r.queryDate).toLocaleDateString()}</p>


                            {r.response && (
                              <>
                                <hr />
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
          {selected && (
            <Form>
              <Form.Label>First name</Form.Label>
              <Form.Control className="mb-2"
                value={selected.firstName}
                onChange={e => setSelected({ ...selected, firstName: e.target.value })} />
              <Form.Label>Last name</Form.Label>
              <Form.Control className="mb-2"
                value={selected.lastName}
                onChange={e => setSelected({ ...selected, lastName: e.target.value })} />
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                className="mb-2"
                value={selected.email || ''}
                onChange={e => setSelected({ ...selected, email: e.target.value })}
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
