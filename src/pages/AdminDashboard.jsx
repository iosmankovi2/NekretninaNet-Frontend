import React, { useEffect, useState } from 'react';
import {
  Card,
  Button,
  Table,
  Modal,
  Form,
} from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import api from '../api/api';

const AdminDashboard = () => {
  /* ================= STATE ================= */
  const [users, setUsers] = useState([]);

  const [selectedUser, setSelectedUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [editData, setEditData] = useState({});
  const [errorMessage, setErrorMessage] = useState('');

  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    username: '',
    password: '',
    address: '',
    email: '',
    phoneNumber: ''
  });

  /* ================= LOAD SUPPORT USERS ================= */
  useEffect(() => {
    loadSupportUsers();
  }, []);

  const loadSupportUsers = async () => {
    try {
      const res = await api.get('/admin/support-accounts');
      setUsers(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        // backend kaže: nema support accounta
        setUsers([]); // prazna tabela
      } else {
        console.error(err);
        alert('Failed to load support users');
      }
    }
  };


  /* ================= CREATE ================= */
  const handleCreateUserChange = (e) => {
    setNewUser({
      ...newUser,
      [e.target.name]: e.target.value,
    });
  };
  const validateCreateUser = () => {
    if (!newUser.firstName.trim()) return 'First name is required';
    if (!newUser.lastName.trim()) return 'Last name is required';
    if (!newUser.username.trim()) return 'Username is required';
    if (!newUser.password.trim()) return 'Password is required';

    if (newUser.email) {
      const emailRegex =
        /^(?!.*\.\.)[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

      if (!emailRegex.test(newUser.email)) {
        return 'Email address is not valid';
      }
    }

    return null;
  };


  const handleCreateUser = async () => {

    const validationError = validateCreateUser();

    // ne šalji request ako forma nije validna
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    try {
      const res = await api.post('/admin/support-accounts', {
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        username: newUser.username,
        password: newUser.password,
        email: newUser.email,
        phoneNumber: newUser.phoneNumber,
        address: newUser.address,
      });
      setUsers(prev => [...prev, res.data]);
      setShowCreateModal(false);
      setErrorMessage('');
      setNewUser({
        firstName: '',
        lastName: '',
        username: '',
        password: '',
        address: '',
        email: '',
        phoneNumber: '',
        userType: 'SUPPORT',
      });
    } catch (err) {

      setErrorMessage(
        err.response?.data?.message ||
        JSON.stringify(err.response?.data) ||
        'Failed to create user'
      );
    }
  };

  /* ================= EDIT ================= */
  const openEditModal = (user) => {
    setErrorMessage('');
    setSelectedUser(user);
    setEditData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      phoneNumber: user.phoneNumber || '',
      address: user.address || '',
    });
    setShowEditModal(true);
  };


  const validateEditUser = () => {
    if (!editData.firstName?.trim()) return 'First name is required';
    if (!editData.lastName?.trim()) return 'Last name is required';

    if (editData.email) {
      const emailRegex =
        /^(?!.*\.\.)[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

      if (!emailRegex.test(editData.email)) {
        return 'Email address is not valid';
      }
    }

    return null;
  };

  const handleEditChange = (e) => {

    setEditData({
      ...editData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdateUser = async () => {
    const validationError = validateEditUser();

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    try {
      const res = await api.patch(
        `/admin/support-accounts/${selectedUser.id}`,
        {
          firstName: editData.firstName,
          lastName: editData.lastName,
          email: editData.email,
          phoneNumber: editData.phoneNumber,
          address: editData.address,
        }
      );

      setUsers(prev =>
        prev.map(u =>
          u.id === selectedUser.id ? res.data : u
        )
      );

      setShowEditModal(false);
      setErrorMessage('');
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to update user'
      );
    }
  };


  /* ================= DELETE ================= */
  const openDeleteModal = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleDeleteUser = async () => {
    try {
      await api.delete(
        `/admin/support-accounts/${selectedUser.id}`
      );

      setUsers(prev =>
        prev.filter(u => u.id !== selectedUser.id)
      );

      setShowDeleteModal(false);
    } catch (err) {
      alert('Failed to delete user');
    }
  };

  /* ================= UI ================= */
  return (
    <DashboardLayout role="ADMIN">
      <Card className="p-4 shadow-lg">
        <h4>User Account Management</h4>

        <Table striped bordered hover responsive className="mt-3">
          <thead>
            <tr>
              <th>ID</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center text-muted">
                  No support accounts found
                </td>
              </tr>
            ) : (
              users.map(user => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.firstName}</td>
                  <td>{user.lastName}</td>
                  <td>{user.email}</td>
                  <td>
                    <Button size="sm" variant="warning" onClick={() => openEditModal(user)}>
                      Update
                    </Button>
                    <Button size="sm" variant="danger" className="ms-2" onClick={() => openDeleteModal(user)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>


        </Table>

        <Button
          variant="success"
          className="mt-3"
          onClick={() => {
            setErrorMessage('');
            setShowCreateModal(true);
          }}
        >
          + Create New User
        </Button>
      </Card>

      {/* ================= CREATE MODAL ================= */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Create New Support User</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {errorMessage && (
            <div className="alert alert-danger">{errorMessage}</div>
          )}

          <Form>
            <Form.Group className="mb-2">
              <Form.Label>First Name</Form.Label>
              <Form.Control name="firstName" value={newUser.firstName} onChange={handleCreateUserChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Last Name</Form.Label>
              <Form.Control name="lastName" value={newUser.lastName} onChange={handleCreateUserChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Username</Form.Label>
              <Form.Control name="username" value={newUser.username} onChange={handleCreateUserChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" name="password" value={newUser.password} onChange={handleCreateUserChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={newUser.email} onChange={handleCreateUserChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Phone Number</Form.Label>
              <Form.Control name="phoneNumber" value={newUser.phoneNumber} onChange={handleCreateUserChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Address</Form.Label>
              <Form.Control name="address" value={newUser.address} onChange={handleCreateUserChange} />
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleCreateUser}
            disabled={!newUser.firstName || !newUser.lastName || !newUser.username || !newUser.password}
          >
            Create User
          </Button>

        </Modal.Footer>
      </Modal>

      {/* ================= EDIT MODAL ================= */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update Support User</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {errorMessage && (
            <div className="alert alert-danger">{errorMessage}</div>
          )}

          <Form>
            <Form.Group className="mb-2">
              <Form.Label>First Name</Form.Label>
              <Form.Control name="firstName" value={editData.firstName || ''} onChange={handleEditChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Last Name</Form.Label>
              <Form.Control name="lastName" value={editData.lastName || ''} onChange={handleEditChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Email</Form.Label>
              <Form.Control name="email" value={editData.email || ''} onChange={handleEditChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Phone Number</Form.Label>
              <Form.Control name="phoneNumber" value={editData.phoneNumber || ''} onChange={handleEditChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Address</Form.Label>
              <Form.Control name="address" value={editData.address || ''} onChange={handleEditChange} />
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleUpdateUser}
            disabled={!editData.firstName || !editData.lastName}
          >
            Save Changes
          </Button>

        </Modal.Footer>
      </Modal>

      {/* ================= DELETE MODAL ================= */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          Are you sure you want to delete user <strong>{selectedUser?.firstName} {selectedUser?.lastName}</strong>?

        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteUser}>
            Yes, Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminDashboard;
