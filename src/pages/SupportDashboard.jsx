import React, { useState } from 'react';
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

/* ================= MOCK DATA ================= */
const initialUsers = [
  { id: 1, username: 'user_mirza', firstName: 'Mirza', lastName: 'Mirić', role: 'USER', status: 'ACTIVE' },
  { id: 2, username: 'support_almir', firstName: 'Almir', lastName: 'Almić', role: 'SUPPORT', status: 'ACTIVE' },
];

const initialReviews = [
  { id: 1, property: 'Apartment Center', username: 'user_mirza', comment: 'Too noisy.' },
  { id: 2, property: 'House Village', username: 'user_lejla', comment: 'Nice location.' },
];

const initialRequests = [
  { id: 1, user: 'Marko M.', question: 'Problem with password', answer: null },
  { id: 2, user: 'Jelena J.', question: 'Question about ad #101', answer: 'Resolved.' },
];

const SupportDashboard = () => {
  const location = useLocation();
  const activeTab =
    new URLSearchParams(location.search).get('tab') || 'accounts';

  /* ================= STATE ================= */
  const [users, setUsers] = useState(initialUsers);
  const [reviews, setReviews] = useState(initialReviews);
  const [requests, setRequests] = useState(initialRequests);

  const [selected, setSelected] = useState(null);
  const [modalType, setModalType] = useState(null);

  const [search, setSearch] = useState({ property: '', username: '' });
  const [answerText, setAnswerText] = useState('');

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

  /* ================= USER ACTIONS ================= */
  const saveUser = () => {
    setUsers(users.map(u => u.id === selected.id ? selected : u));
    closeModal();
  };

  const deleteUser = () => {
    setUsers(users.filter(u => u.id !== selected.id));
    closeModal();
  };

  /* ================= REVIEW ACTIONS ================= */
  const deleteReview = () => {
    setReviews(reviews.filter(r => r.id !== selected.id));
    closeModal();
  };

  /* ================= REQUEST ACTIONS ================= */
  const sendAnswer = () => {
    setRequests(
      requests.map(r =>
        r.id === selected.id ? { ...r, answer: answerText } : r
      )
    );
    closeModal();
  };

  const filteredReviews = reviews.filter(
    r =>
      r.property.toLowerCase().includes(search.property.toLowerCase()) &&
      r.username.toLowerCase().includes(search.username.toLowerCase())
  );

  return (
    <DashboardLayout role="SUPPORT">
      <Tabs activeKey={activeTab} className="mb-3 shadow-sm">

        {/* ================= ACCOUNTS ================= */}
        <Tab eventKey="accounts" title="Accounts">
          <Card className="p-4 shadow-sm">
            <h4>User & Support Accounts</h4>

            <Table striped bordered hover className="mt-3">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.username}</td>
                    <td>{u.firstName} {u.lastName}</td>
                    <td>{u.role}</td>
                    <td>
                      <Badge bg={u.status === 'ACTIVE' ? 'success' : 'secondary'}>
                        {u.status}
                      </Badge>
                    </td>
                    <td>
                      <Button size="sm" variant="warning" className="me-2"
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
        <Tab eventKey="reviews" title="Reviews">
          <Card className="p-4 shadow-sm">
            <h4>Review Management</h4>

            <Form className="d-flex gap-2 mb-3">
              <Form.Control
                placeholder="Property name"
                value={search.property}
                onChange={e => setSearch({ ...search, property: e.target.value })}
              />
              <Form.Control
                placeholder="Username"
                value={search.username}
                onChange={e => setSearch({ ...search, username: e.target.value })}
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
                {filteredReviews.map(r => (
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
        <Tab eventKey="requests" title="Support Requests">
          <Card className="p-4 shadow-sm">
            <h4>Support Requests</h4>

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
                {requests.map(r => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.user}</td>
                    <td>{r.question}</td>
                    <td>
                      <Badge bg={r.answer ? 'success' : 'warning'}>
                        {r.answer ? 'Answered' : 'Pending'}
                      </Badge>
                    </td>
                    <td>
                      <Button size="sm"
                        onClick={() => openModal('answer', r)}>
                        Answer
                      </Button>
                    </td>
                  </tr>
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
              <Form.Control className="mb-2"
                value={selected.firstName}
                onChange={e => setSelected({ ...selected, firstName: e.target.value })} />
              <Form.Control className="mb-2"
                value={selected.lastName}
                onChange={e => setSelected({ ...selected, lastName: e.target.value })} />
              <Form.Select
                value={selected.role}
                onChange={e => setSelected({ ...selected, role: e.target.value })}>
                <option>USER</option>
                <option>SUPPORT</option>
              </Form.Select>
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
        <Modal.Body>Are you sure?</Modal.Body>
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
