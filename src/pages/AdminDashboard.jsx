import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Row,
  Col,
  Badge
} from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import api from '../api/api';

// Regex pravila identična backend DTO-ovima
const nameRegex = /^[A-Za-zČĆŽŠĐčćžšđ -]+$/;
const usernameRegex = /^[A-Za-z0-9._]+$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\d{3}-\d{3}-\d{3}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,}$/;

const AdminDashboard = () => {
  /* ================= STATE ================= */
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const [newUser, setNewUser] = useState({
    firstName: '', lastName: '', username: '', password: '', address: '', email: '', phoneNumber: ''
  });
  const [createErrors, setCreateErrors] = useState({});

  const [editData, setEditData] = useState({
    firstName: '', lastName: '', username: '', email: '', phoneNumber: '', address: '', password: ''
  });
  const [editErrors, setEditErrors] = useState({});

  const location = useLocation();
  const activeTab = new URLSearchParams(location.search).get('tab') || 'users';

  /* ================= VALIDATION LOGIC ================= */
  const validateField = (name, value, isRequired = true) => {
    let error = null;
    
    if (isRequired && (!value || value.toString().trim() === '')) {
      return "This field is required";
    }

    if (!value || value.toString().trim() === '') return null;

    switch (name) {
      case 'firstName':
      case 'lastName':
        if (!nameRegex.test(value)) error = "Only letters, spaces, and dashes allowed";
        else if (value.length > 50) error = "Maximum 50 characters";
        break;
      case 'username':
        if (value.length < 4 || value.length > 15) error = "Must be 4-15 characters";
        else if (!usernameRegex.test(value)) error = "Only letters, numbers, dot and underscore";
        break;
      case 'email':
        if (!emailRegex.test(value)) error = "Invalid email format";
        else if (value.length > 50) error = "Maximum 50 characters";
        break;
      case 'phoneNumber':
        if (!phoneRegex.test(value)) error = "Required format: XXX-XXX-XXX";
        break;
      case 'password':
        if (!passwordRegex.test(value)) 
          error = "Min 12 chars, must have uppercase, lowercase and a number";
        break;
      case 'address':
        if (value.length > 100) error = "Maximum 100 characters";
        break;
      default: break;
    }
    return error;
  };

  /* ================= HANDLERS ================= */
  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setNewUser(prev => ({ ...prev, [name]: value }));
    // Pri kreiranju: sve je obavezno osim adrese i telefona
    const isRequired = !['phoneNumber', 'address'].includes(name);
    const error = validateField(name, value, isRequired);
    setCreateErrors(prev => ({ ...prev, [name]: error }));
    setErrorMessage('');
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
    // Pri editu: lozinka, telefon i adresa nisu obavezni
    const isRequired = !['password', 'phoneNumber', 'address'].includes(name);
    const error = validateField(name, value, isRequired);
    setEditErrors(prev => ({ ...prev, [name]: error }));
    setErrorMessage('');
  };

  /* ================= FETCH DATA ================= */
  useEffect(() => {
    if (activeTab === 'users') loadSupportUsers();
    else if (activeTab === 'logs') fetchLogs();
  }, [activeTab]);

  const loadSupportUsers = async () => {
    try {
      const res = await api.get('/admin/support-accounts');
      setUsers(res.data);
    } catch (err) {
      setUsers([]);
    }
  };

  const fetchLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await api.get('/admin/log');
      setLogs(res.data || []);
    } catch (err) {
      setLogs([]);
    } finally { setLoadingLogs(false); }
  };

  /* ================= ACTIONS ================= */
  const handleCreateUser = async () => {
    try {
      const payload = { ...newUser };
      // Očisti opcionalna polja
      if (!payload.phoneNumber?.trim()) delete payload.phoneNumber;
      if (!payload.address?.trim()) delete payload.address;

      const res = await api.post('/admin/support-accounts', payload);
      setUsers(prev => [...prev, res.data]);
      setShowCreateModal(false);
      setNewUser({ firstName: '', lastName: '', username: '', password: '', address: '', email: '', phoneNumber: '' });
      setCreateErrors({});
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleUpdateUser = async () => {
    try {
      const payload = {
        firstName: editData.firstName,
        lastName: editData.lastName,
        username: editData.username,
        email: editData.email,
        phoneNumber: editData.phoneNumber,
        address: editData.address,
        password: editData.password
      };

      // Ako lozinka nije unesena, nemoj je slati
      if (!payload.password?.trim()) delete payload.password;
      
      // Opcionalna polja šalji kao null ako su prazna da zadovolje backend
      if (!payload.phoneNumber?.trim()) payload.phoneNumber = null;
      if (!payload.address?.trim()) payload.address = null;

      await api.patch(`/admin/support-accounts/${selectedUser.id}`, payload);
      loadSupportUsers();
      setShowEditModal(false);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to update user');
    }
  };

  const handleDeleteUser = async () => {
    try {
      await api.delete(`/admin/support-accounts/${selectedUser.id}`);
      setUsers(prev => prev.filter(u => u.id !== selectedUser.id));
      setShowDeleteModal(false);
    } catch (err) { alert('Failed to delete user'); }
  };

  /* ================= VALIDITY CHECKS ================= */
  const isCreateValid = 
    newUser.firstName && newUser.lastName && newUser.username && 
    newUser.password && newUser.email &&
    Object.values(createErrors).every(err => err === null);

  const isEditValid = 
    editData.firstName && editData.lastName && editData.username && editData.email &&
    Object.values(editErrors).every(err => err === null);

  return (
    <DashboardLayout role="ADMIN">
      {activeTab === 'users' ? (
        <Card className="p-4 shadow-sm border-0">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className="fw-bold">Support Account Management</h4>
            <Button variant="success" onClick={() => { setErrorMessage(''); setShowCreateModal(true); }}>
              + Create Support User
            </Button>
          </div>

          <Table striped hover responsive className="align-middle">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan="4" className="text-center py-4 text-muted">No support accounts found</td></tr>
              ) : (
                users.map(user => (
                  <tr key={user.id}>
                    <td>{user.firstName} {user.lastName}</td>
                    <td><code className="text-primary">{user.username}</code></td>
                    <td>{user.email}</td>
                    <td>
                      <Button size="sm" variant="warning" className="me-2" onClick={() => {
                        setSelectedUser(user);
                        setEditData({ ...user, password: '' });
                        setEditErrors({});
                        setShowEditModal(true);
                      }}>Update</Button>
                      <Button size="sm" variant="outline-danger" onClick={() => {
                        setSelectedUser(user);
                        setShowDeleteModal(true);
                      }}>Delete</Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card>
      ) : (
        <Card className="p-4 shadow-sm border-0">
          <div className="d-flex justify-content-between mb-4">
            <h4 className="fw-bold">Administrator Activity Logs</h4>
            <Button variant="primary" onClick={fetchLogs} disabled={loadingLogs}>
              {loadingLogs ? 'Loading...' : 'Refresh Logs'}
            </Button>
          </div>
          <Table striped hover responsive className="small">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Action</th>
                <th>Target User</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id}>
                  <td>{log.id}</td>
                  <td><Badge bg="info">{log.action}</Badge></td>
                  <td>{log.username}</td>
                  <td>{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      {/* CREATE MODAL */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg" centered>
        <Modal.Header closeButton><Modal.Title>New Support Account</Modal.Title></Modal.Header>
        <Modal.Body>
          {errorMessage && <div className="alert alert-danger py-2">{errorMessage}</div>}
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control name="firstName" value={newUser.firstName} onChange={handleCreateChange} isInvalid={!!createErrors.firstName} />
                  <Form.Control.Feedback type="invalid">{createErrors.firstName}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control name="lastName" value={newUser.lastName} onChange={handleCreateChange} isInvalid={!!createErrors.lastName} />
                  <Form.Control.Feedback type="invalid">{createErrors.lastName}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control name="username" value={newUser.username} onChange={handleCreateChange} isInvalid={!!createErrors.username} />
              <Form.Control.Feedback type="invalid">{createErrors.username}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={newUser.email} onChange={handleCreateChange} isInvalid={!!createErrors.email} />
              <Form.Control.Feedback type="invalid">{createErrors.email}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" name="password" value={newUser.password} onChange={handleCreateChange} isInvalid={!!createErrors.password} />
              <Form.Control.Feedback type="invalid">{createErrors.password}</Form.Control.Feedback>
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone (Optional: XXX-XXX-XXX)</Form.Label>
                  <Form.Control name="phoneNumber" value={newUser.phoneNumber} onChange={handleCreateChange} isInvalid={!!createErrors.phoneNumber} placeholder="123-456-789" />
                  <Form.Control.Feedback type="invalid">{createErrors.phoneNumber}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Address (Optional)</Form.Label>
                  <Form.Control name="address" value={newUser.address} onChange={handleCreateChange} isInvalid={!!createErrors.address} />
                  <Form.Control.Feedback type="invalid">{createErrors.address}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={handleCreateUser} disabled={!isCreateValid}>Create Account</Button>
        </Modal.Footer>
      </Modal>

      {/* EDIT MODAL */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg" centered>
        <Modal.Header closeButton><Modal.Title>Update Support User</Modal.Title></Modal.Header>
        <Modal.Body>
          {errorMessage && <div className="alert alert-danger py-2">{errorMessage}</div>}
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control name="firstName" value={editData.firstName} onChange={handleEditChange} isInvalid={!!editErrors.firstName} />
                  <Form.Control.Feedback type="invalid">{editErrors.firstName}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control name="lastName" value={editData.lastName} onChange={handleEditChange} isInvalid={!!editErrors.lastName} />
                  <Form.Control.Feedback type="invalid">{editErrors.lastName}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control name="username" value={editData.username} onChange={handleEditChange} isInvalid={!!editErrors.username} />
              <Form.Control.Feedback type="invalid">{editErrors.username}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control name="email" value={editData.email} onChange={handleEditChange} isInvalid={!!editErrors.email} />
              <Form.Control.Feedback type="invalid">{editErrors.email}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>New Password (min 12 chars, leave blank to keep current)</Form.Label>
              <Form.Control type="password" name="password" value={editData.password} onChange={handleEditChange} isInvalid={!!editErrors.password} />
              <Form.Control.Feedback type="invalid">{editErrors.password}</Form.Control.Feedback>
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone (XXX-XXX-XXX)</Form.Label>
                  <Form.Control name="phoneNumber" value={editData.phoneNumber || ''} onChange={handleEditChange} isInvalid={!!editErrors.phoneNumber} />
                  <Form.Control.Feedback type="invalid">{editErrors.phoneNumber}</Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Address</Form.Label>
                  <Form.Control name="address" value={editData.address || ''} onChange={handleEditChange} isInvalid={!!editErrors.address} />
                  <Form.Control.Feedback type="invalid">{editErrors.address}</Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={handleUpdateUser} disabled={!isEditValid}>Save Changes</Button>
        </Modal.Footer>
      </Modal>

      {/* DELETE MODAL */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton><Modal.Title>Confirm Deletion</Modal.Title></Modal.Header>
        <Modal.Body>Are you sure you want to delete user <strong>{selectedUser?.username}</strong>?</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDeleteUser}>Yes, Delete</Button>
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminDashboard;