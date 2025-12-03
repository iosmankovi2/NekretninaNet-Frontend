import React from 'react';
import { Container, Row, Col, Card, Button, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';

// Hardkodirani podaci za Support korisnike (RoleID 2 prema ERD-u)
const supportUsers = [
    { id: 101, username: 'support_ana', name: 'Ana Anić', role: 'Podrška', status: 'Aktivan' },
    { id: 102, username: 'support_petar', name: 'Petar Perić', role: 'Podrška', status: 'Neaktivan' },
    { id: 103, username: 'support_maja', name: 'Maja Majić', role: 'Podrška', status: 'Aktivan' },
];

const AdminDashboard = () => {
   

    return (
        <DashboardLayout role="ADMIN"> {/* Koristimo Layout */}
            
            <Card className="p-4 shadow-lg">
                <h4>Upravljanje svim korisničkim računima</h4>
                <p>Prikaz tabele korisničkih računa tipa **Podrška** (podaci su hardkodirani).</p>
                
                <Table striped bordered hover responsive className="mt-3">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Korisničko ime</th>
                            <th>Ime i Prezime</th>
                            <th>Uloga</th>
                            <th>Status</th>
                            <th>Akcije</th>
                        </tr>
                    </thead>
                    <tbody>
                        {supportUsers.map(user => (
                            <tr key={user.id}>
                                <td>{user.id}</td>
                                <td>{user.username}</td>
                                <td>{user.name}</td>
                                <td>{user.role}</td>
                                <td><span className={`badge ${user.status === 'Aktivan' ? 'bg-success' : 'bg-secondary'}`}>{user.status}</span></td>
                                <td>
                                    <Button variant="warning" size="sm" className="me-2">Ažuriraj</Button>
                                    <Button variant="danger" size="sm">Obriši</Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
                
                <Button variant="success" className="mt-3 w-auto">
                    + Kreiraj novi korisnički račun
                </Button>
            </Card>
        </DashboardLayout>
    );
};

export default AdminDashboard;