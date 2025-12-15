import React, { useState } from 'react';
import {
  Card,
  Button,
  Table,
  Modal,
  Form,
} from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';

// MOCK DATA (later from backend)
const initialUsers = [
  { id: 101, username: 'support_ana', name: 'Ana Anić', role: 'Support', status: 'ACTIVE' },
  { id: 102, username: 'support_petar', name: 'Petar Perić', role: 'Support', status: 'INACTIVE' },
  { id: 103, username: 'support_maja', name: 'Maja Majić', role: 'Support', status: 'ACTIVE' },
];

const AdminDashboard = () => {
  const [users, setUsers] = useState(initialUsers);

  const [selectedUser, setSelectedUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [editData, setEditData] = useState({});

  const [showCreateModal, setShowCreateModal] = useState(false);

const [newUser, setNewUser] = useState({
  firstName: '',
  lastName: '',
  username: '',
  password: '',
  address: '',
  email: '',
  phoneNumber: '',
  userType: 'SUPPORT',
});

  /* ================= EDIT ================= */
  const openEditModal = (user) => {
    setSelectedUser(user);
    setEditData(user);
    setShowEditModal(true);
  };

  const handleEditChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdateUser = () => {
    // later → PUT /admin/users/{id}
    const updated = users.map(u =>
      u.id === selectedUser.id ? editData : u
    );
    setUsers(updated);
    setShowEditModal(false);
  };

  /* ================= DELETE ================= */
  const openDeleteModal = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleDeleteUser = () => {
    // later → DELETE /admin/users/{id}
    const updated = users.filter(u => u.id !== selectedUser.id);
    setUsers(updated);
    setShowDeleteModal(false);
  };

  const handleCreateUserChange = (e) => {
  setNewUser({
    ...newUser,
    [e.target.name]: e.target.value,
  });
};

const handleCreateUser = () => {
  // later → POST /admin/users
  const createdUser = {
    id: Date.now(),
    username: newUser.username,
    name: `${newUser.firstName} ${newUser.lastName}`,
    role: newUser.userType,
    status: 'ACTIVE',
  };

  setUsers([...users, createdUser]);

  setShowCreateModal(false);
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
};


  return (
    <DashboardLayout role="ADMIN">
      <Card className="p-4 shadow-lg">
        <h4>User Account Management</h4>

        <Table striped bordered hover responsive className="mt-3">
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Full Name</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.username}</td>
                <td>{user.name}</td>
                <td>{user.role}</td>
                <td>
                  <span
                    className={`badge ${
                      user.status === 'ACTIVE'
                        ? 'bg-success'
                        : 'bg-secondary'
                    }`}
                  >
                    {user.status}
                  </span>
                </td>
                <td>
                  <Button
                    variant="warning"
                    size="sm"
                    className="me-2"
                    onClick={() => openEditModal(user)}
                  >
                    Update
                  </Button>

                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => openDeleteModal(user)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

              <Button
                  variant="success"
                  className="mt-3 w-auto"
                  onClick={() => setShowCreateModal(true)}
              >
                  + Create New User
              </Button>

      </Card>

      {/* ================= EDIT MODAL ================= */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update User</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control
                name="username"
                value={editData.username || ''}
                onChange={handleEditChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                name="name"
                value={editData.name || ''}
                onChange={handleEditChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="status"
                value={editData.status || ''}
                onChange={handleEditChange}
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateUser}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ================= DELETE CONFIRM MODAL ================= */}
      <Modal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          Are you sure you want to delete user{' '}
          <strong>{selectedUser?.username}</strong>?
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

      <Modal
  show={showCreateModal}
  onHide={() => setShowCreateModal(false)}
  centered
>
  <Modal.Header closeButton>
    <Modal.Title>Create New User</Modal.Title>
  </Modal.Header>

  <Modal.Body>
    <Form>
      <Form.Group className="mb-2">
        <Form.Label>First Name</Form.Label>
        <Form.Control
          name="firstName"
          value={newUser.firstName}
          onChange={handleCreateUserChange}
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>Last Name</Form.Label>
        <Form.Control
          name="lastName"
          value={newUser.lastName}
          onChange={handleCreateUserChange}
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>Username</Form.Label>
        <Form.Control
          name="username"
          value={newUser.username}
          onChange={handleCreateUserChange}
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>Password</Form.Label>
        <Form.Control
          type="password"
          name="password"
          value={newUser.password}
          onChange={handleCreateUserChange}
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>Email</Form.Label>
        <Form.Control
          type="email"
          name="email"
          value={newUser.email}
          onChange={handleCreateUserChange}
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>Phone Number</Form.Label>
        <Form.Control
          name="phoneNumber"
          value={newUser.phoneNumber}
          onChange={handleCreateUserChange}
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>Address</Form.Label>
        <Form.Control
          name="address"
          value={newUser.address}
          onChange={handleCreateUserChange}
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>User Type</Form.Label>
        <Form.Select
          name="userType"
          value={newUser.userType}
          onChange={handleCreateUserChange}
        >
          <option value="ADMIN">Admin</option>
          <option value="SUPPORT">Support</option>
          <option value="USER">User</option>
        </Form.Select>
      </Form.Group>
    </Form>
  </Modal.Body>

  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
      Cancel
    </Button>
    <Button variant="primary" onClick={handleCreateUser}>
      Create User
    </Button>
  </Modal.Footer>
</Modal>

    </DashboardLayout>
  );
  
};

export default AdminDashboard;
