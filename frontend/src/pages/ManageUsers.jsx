
import { useEffect, useState } from "react";

function ManageUsers() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const fetchUsers = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/admin/users",
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setUsers(data.users || []);
            } else {
                setMessage(data.message || "Unable to load users");
            }
        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to the server");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (id, name) => {
        console.log("Delete clicked:", id, name);
        const confirmed = window.confirm(
            `Are you sure you want to delete ${name}?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/users/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("User deleted successfully");
                fetchUsers();
            } else {
                setMessage(data.message || "Unable to delete user");
            }
        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to the server");
        }
    };

    const filteredUsers = users.filter((user) =>
        `${user.full_name} ${user.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <main className="admin-dashboard">
            <section className="admin-hero">
                <div>
                    <span className="admin-eyebrow">USER MANAGEMENT</span>
                    <h1>Manage Registered Users</h1>
                    <p>View, search and manage registered accounts.</p>
                </div>
                <div className="admin-hero-icon">👥</div>
            </section>

            <section className="admin-content">
                <div className="admin-heading">
                    <div>
                        <h2>Registered Users</h2>
                        <p>Total accounts: {users.length}</p>
                    </div>
                </div>

                <input
                    type="text"
                    className="user-search"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                {message && <p className="user-message">{message}</p>}

                {loading ? (
                    <p>Loading users...</p>
                ) : (
                    <div className="users-table-wrapper">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>FULL NAME</th>
                                    <th>EMAIL</th>
                                    <th>ROLE</th>
                                    <th>REGISTERED DATE</th>
                                    <th>ACTION</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan="6">No users found.</td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((user) => (
                                        <tr key={user.id}>
                                            <td>{user.id}</td>
                                            <td>{user.full_name}</td>
                                            <td>{user.email}</td>
                                            <td>
                                                <span className="user-role">
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td>
                                                {new Date(user.created_at).toLocaleDateString()}
                                            </td>
                                            <td>
                                                {user.role === "admin" ? (
                                                    <span className="protected-user">
                                                        Protected
                                                    </span>
                                                ) : (
                                                    <button
                                                        className="user-delete-btn"
                                                        onClick={() =>
                                                            handleDelete(user.id, user.full_name)
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}

export default ManageUsers;
