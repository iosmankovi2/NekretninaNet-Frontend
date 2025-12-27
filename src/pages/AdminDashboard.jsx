import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Card,
  Button,
  Table,
  Modal,
  Form,
} from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import api from '../api/api';
const nameRegex = /^[A-Za-zČĆŽŠĐčćžšđ -]+$/;
const usernameRegex = /^[A-Za-z0-9._]{4,15}$/;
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

  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const activeTab = queryParams.get('tab') || 'users';

  /* ================= FETCH LOGS ================= */
    const fetchLogs = async () => {
      setLoadingLogs(true);
      try {
        const res = await api.get('/admin/log');
        setLogs(res.data || []);
      } catch (err) {
        console.error("Error fetching logs:", err);
        setLogs([]);
      } finally {
        setLoadingLogs(false);
      }
    };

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
        setUsers([]); // prazna tabela
      } else {
        console.warn('No support accounts found');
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
  if (!nameRegex.test(newUser.firstName)) return 'Invalid first name';
  if (!nameRegex.test(newUser.lastName)) return 'Invalid last name';

  if (!usernameRegex.test(newUser.username))
    return 'Username must be 4-15 characters';

  if (!emailRegex.test(newUser.email))
    return 'Invalid email';

  if (newUser.phoneNumber && !phoneRegex.test(newUser.phoneNumber))
    return 'Phone format must be XXX-XXX-XXX';

  if (newUser.address.length > 100)
    return 'Address max 100 characters';

  if (!newUser.password) 
    return 'Password is required';
  
  if (!passwordRegex.test(newUser.password)) 
    return 'Password must be at least 12 characters with uppercase, lowercase and a number';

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
        //phoneNumber: newUser.phoneNumber,
        //address: newUser.address,
        phoneNumber: newUser.phoneNumber?.trim() === "" ? null : newUser.phoneNumber,
        address: newUser.address?.trim() === "" ? null : newUser.address,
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
      username: user.username || '',
      email: user.email || '',
      phoneNumber: user.phoneNumber || '',
      address: user.address || '',
      password: ''
    });
    setShowEditModal(true);
  };


  const validateEditUser = () => {
    if (!nameRegex.test(editData.firstName)) return 'Invalid first name';
    if (!nameRegex.test(editData.lastName)) return 'Invalid last name';
    if (!usernameRegex.test(editData.username)) return 'Username must be 4-15 characters';
    if (editData.email && !emailRegex.test(editData.email)) return 'Invalid email';
    if (editData.phoneNumber && !phoneRegex.test(editData.phoneNumber)) return 'Phone format must be XXX-XXX-XXX';
    if (editData.address?.length > 100) return 'Address max 100 characters';

    if (editData.password && editData.password.trim() !== '') {
      if (!passwordRegex.test(editData.password)) return 'Password must be at least 12 characters with uppercase, lowercase and a number';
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


    const payload = {
      firstName: editData.firstName,
      lastName: editData.lastName,
      username: editData.username,
      email: editData.email,
      //phoneNumber: editData.phoneNumber,
      //address: editData.address,
      phoneNumber: editData.phoneNumber?.trim() === "" ? null : editData.phoneNumber,
      address: editData.address?.trim() === "" ? null : editData.address,
    };


    if (editData.password && editData.password.trim() !== '') {
      payload.password = editData.password;
    }

    try {
      const res = await api.patch(
        `/admin/support-accounts/${selectedUser.id}`,
        payload
      );

      setUsers(prev =>
        prev.map(u =>
        u.id === selectedUser.id
  ? {
      ...u,
      firstName: editData.firstName,
      lastName: editData.lastName,
      username: editData.username,
      email: editData.email,
      phoneNumber: editData.phoneNumber,
      address: editData.address,
    }
  : u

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
    {activeTab === 'users' ? (
      <Card className="p-4 shadow-lg">
        <h4>User Account Management</h4>

        <Table striped bordered hover responsive className="mt-3">
          <thead>
            <tr>
              {/*<th>ID</th>*/}
              <th>First Name</th>
              <th>Last Name</th>
              <th>Username</th>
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
                  {/*<td>{user.id}</td>*/}
                  <td>{user.firstName}</td>
                  <td>{user.lastName}</td>
                  <td>{user.username}</td>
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
    ) : (
        /* --- LOGS MODAL--- */
              <Card className="p-4 shadow-lg">
                <h4>Administrator Logs</h4>

                <div className="mb-3">
                  <Button
                    variant="primary"
                    onClick={fetchLogs}
                    disabled={loadingLogs}
                  >
                    {loadingLogs ? 'Loading...' : 'Fetch Logs'}
                  </Button>
                </div>

                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Admin ID</th>
                      <th>Action</th>
                      <th>Target Username</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center text-muted">
                          No logs found. Click "Fetch Logs" to load data.
                        </td>
                      </tr>
                    ) : (
                      logs.map((log) => (
                        <tr key={log.id}>
                          <td>{log.id}</td>
                          <td>{log.adminId}</td>
                          <td>{log.action}</td>
                          <td>{log.username}</td>
                          <td>{new Date(log.timestamp).toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </Card>
            )}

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
              <Form.Label>Username</Form.Label>
              <Form.Control
                name="username"
                value={editData.username || ''}
                onChange={handleEditChange}
                /*disabled*/
                className="bg-light"
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>New Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={editData.password || ''}
                onChange={handleEditChange}
              />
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
