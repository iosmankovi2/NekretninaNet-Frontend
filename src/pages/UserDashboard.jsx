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

const UserDashboard = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const activeTab =
        new URLSearchParams(location.search).get('tab') || 'ads';

    /* ================= STATE ================= */
    const [ads, setAds] = useState([]);
    const [showModal, setShowModal] = useState(false);

    // === SUPPORT REQUESTS ===
    const [supportRequests, setSupportRequests] = useState([]);
    const [expandedId, setExpandedId] = useState(null);
    const [showSupportModal, setShowSupportModal] = useState(false);
    const [supportForm, setSupportForm] = useState({
        subject: '',
        message: '',
    });

    const [formData, setFormData] = useState({
        title: '',
        price: '',
        location: '',
        area: '',
        yearBuilt: '',
        description: '',
    });

    /* ================= LOAD DATA ================= */
    useEffect(() => {
        const storedAds = JSON.parse(localStorage.getItem('myAds')) || [];
        setAds(storedAds);

        let storedSupport =
            JSON.parse(localStorage.getItem('support_requests'));

        // 👇 SAMO MOCK PODACI DA SE VIDI KAKO IZGLEDA
        if (!storedSupport || storedSupport.length === 0) {
            storedSupport = [
                {
                    id: 1,
                    subject: 'Problem with ad publishing',
                    message: 'I cannot publish my real estate ad, the button does nothing.',
                    answer: 'The issue has been resolved. Please try again.',
                    createdAt: '01/12/2025',
                },
                {
                    id: 2,
                    subject: 'Account verification question',
                    message: 'How long does account verification usually take?',
                    answer: null,
                    createdAt: '03/12/2025',
                },
                {
                    id: 3,
                    subject: 'Edit ad not working',
                    message: 'When I click edit on my ad, the form does not open.',
                    answer: 'This is a known issue and will be fixed in the next update.',
                    createdAt: '05/12/2025',
                },
            ];

            localStorage.setItem(
                'support_requests',
                JSON.stringify(storedSupport)
            );
        }

        setSupportRequests(storedSupport);

        // MOCK ACCOUNT DATA
        const storedAccount =
            JSON.parse(localStorage.getItem('user_account')) || {
                fullName: 'John Doe',
                email: 'john.doe@email.com',
                phone: '+387 61 123 456',
            };

        setAccountData(storedAccount);

    }, []);


    /* ================= HANDLERS ================= */
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleCreateAd = () => {
        const newAd = {
            id: Date.now(),
            title: formData.title,
            price: Number(formData.price),
            location: formData.location,
            area: Number(formData.area),
            yearBuilt: Number(formData.yearBuilt),
            description: formData.description,
            publishDate: new Date().toISOString().split('T')[0],
            status: 'PUBLISHED',
        };

        const updatedAds = [...ads, newAd];
        localStorage.setItem('myAds', JSON.stringify(updatedAds));
        setAds(updatedAds);

        setShowModal(false);
        setFormData({
            title: '',
            price: '',
            location: '',
            area: '',
            yearBuilt: '',
            description: '',
        });
    };

    /* ================= SUPPORT REQUESTS ================= */
    const handleCreateSupportRequest = () => {
        const newRequest = {
            id: Date.now(),
            subject: supportForm.subject,
            message: supportForm.message,
            answer: null,
            createdAt: new Date().toLocaleDateString(),
        };

        const updated = [newRequest, ...supportRequests];
        setSupportRequests(updated);
        localStorage.setItem('support_requests', JSON.stringify(updated));

        setSupportForm({ subject: '', message: '' });
        setShowSupportModal(false);
    };
    const handleAccountChange = (e) => {
        setAccountData({
            ...accountData,
            [e.target.name]: e.target.value,
        });
    };

    const handleUpdateAccount = () => {
        // later → PUT /users/me
        localStorage.setItem(
            'user_account',
            JSON.stringify(accountData)
        );
        alert('Account updated successfully');
    };

    const handleDeleteAccount = () => {
        // later → DELETE /users/me
        localStorage.clear();
        navigate('/login');
    };

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };
    // === ACCOUNT ===
    const [accountData, setAccountData] = useState({
        fullName: '',
        email: '',
        phone: '',
    });

    const [showDeleteModal, setShowDeleteModal] = useState(false);

    /* ================= UI ================= */
    return (
        <DashboardLayout role="USER">
            <Tabs activeKey={activeTab} className="mb-3 shadow-sm">

                {/* ================= MY ADS ================= */}
                <Tab eventKey="ads" title="My Ads">
                    <Card className="p-4 shadow-sm">

                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h4 className="mb-0">My Real Estate Ads</h4>
                            <Button variant="primary" onClick={() => setShowModal(true)}>
                                + Create New Ad
                            </Button>
                        </div>

                        {ads.length === 0 ? (
                            <p className="text-muted">No ads available.</p>
                        ) : (
                            ads.map((ad) => (
                                <Card
                                    key={ad.id}
                                    className="p-3 mb-2 shadow-sm"
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => navigate(`/real-estate/${ad.id}`)}
                                >
                                    <h5 className="mb-1">{ad.title}</h5>
                                    <small className="text-muted">{ad.location}</small>
                                </Card>
                            ))
                        )}
                    </Card>
                </Tab>

                {/* ================= REQUESTS & SUPPORT ================= */}
                <Tab eventKey="requests" title="Requests & Support">
                    <Card className="p-4 shadow-sm">

                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h4 className="mb-0">Requests & Support</h4>
                            <Button onClick={() => setShowSupportModal(true)}>
                                + New Support Request
                            </Button>
                        </div>

                        <h6 className="mt-4">Support Requests</h6>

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
                                            <Badge bg={req.answer ? 'success' : 'warning'}>
                                                {req.answer ? 'Answered' : 'Pending'}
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

                        <h6 className="mt-5">Ad Requests</h6>
                        <p className="text-muted small">
                            Requests related to ads are displayed inside each individual ad
                            (My Ads → click on an ad).
                        </p>
                    </Card>
                </Tab>

                {/* ================= ACCOUNT ================= */}
                <Tab eventKey="account" title="My Account">
                    <Card className="p-4 shadow-sm">
                        <h4 className="mb-4">Account Management</h4>

                        <Form>
                            <Form.Group className="mb-3">
                                <Form.Label>Full Name</Form.Label>
                                <Form.Control
                                    name="fullName"
                                    value={accountData.fullName}
                                    onChange={handleAccountChange}
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Email</Form.Label>
                                <Form.Control
                                    name="email"
                                    type="email"
                                    value={accountData.email}
                                    onChange={handleAccountChange}
                                />
                            </Form.Group>

                            <Form.Group className="mb-4">
                                <Form.Label>Phone</Form.Label>
                                <Form.Control
                                    name="phone"
                                    value={accountData.phone}
                                    onChange={handleAccountChange}
                                />
                            </Form.Group>

                            <div className="d-flex justify-content-between">
                                <Button variant="primary" onClick={handleUpdateAccount}>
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
            <Modal
                show={showDeleteModal}
                onHide={() => setShowDeleteModal(false)}
                centered
            >
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Account Deletion</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    Are you sure you want to permanently delete your account?
                </Modal.Body>

                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={() => setShowDeleteModal(false)}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="danger"
                        onClick={handleDeleteAccount}
                    >
                        Yes, Delete
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* ================= CREATE AD MODAL ================= */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Create Real Estate Ad</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Title</Form.Label>
                            <Form.Control name="title" value={formData.title} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Location</Form.Label>
                            <Form.Control name="location" value={formData.location} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Price</Form.Label>
                            <Form.Control type="number" name="price" value={formData.price} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Area (m²)</Form.Label>
                            <Form.Control type="number" name="area" value={formData.area} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Year Built</Form.Label>
                            <Form.Control type="number" name="yearBuilt" value={formData.yearBuilt} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Description</Form.Label>
                            <Form.Control as="textarea" rows={3} name="description" value={formData.description} onChange={handleChange} />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleCreateAd}>Create & Publish</Button>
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
                    <Button variant="secondary" onClick={() => setShowSupportModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleCreateSupportRequest}>Send</Button>
                </Modal.Footer>
            </Modal>
        </DashboardLayout>
    );
};

export default UserDashboard;
