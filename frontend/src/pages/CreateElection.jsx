import API_URL from "../api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function CreateElection() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const emptyForm = {
    title: "",
    description: "",
    start_date: "",
    end_date: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [elections, setElections] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");


  const fetchElections = async () => {
    try {
      const response = await fetch(
        `${API_URL}/elections`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to load elections.");
        return;
      }

      setElections(data.elections || []);
      setError("");

    } catch (error) {
      console.error("Fetch elections error:", error);
      setError("Unable to connect to the server.");
    }
  };


  useEffect(() => {
    fetchElections();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (new Date(form.end_date) <= new Date(form.start_date)) {
      setError("End date must be after start date.");
      return;
    }

    setLoading(true);

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/elections/${editingId}`
          : `${API_URL}/elections`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to save election.");
        return;
      }

      setMessage(
        isEditing
          ? "Election updated successfully!"
          : "Election created successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);
      await fetchElections();

    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (election) => {
    setEditingId(election.id);

    setForm({
      title: election.title || "",
      description: election.description || "",
      start_date: election.start_date
        ? new Date(election.start_date).toISOString().slice(0, 16)
        : "",
      end_date: election.end_date
        ? new Date(election.end_date).toISOString().slice(0, 16)
        : "",
    });

    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (electionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this election? Its candidates will also be deleted if it has no votes."
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/elections/${electionId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to delete election.");
        return;
      }

      setMessage("Election deleted successfully!");
      await fetchElections();

      if (editingId === electionId) {
        cancelEdit();
      }
    } catch {
      setError("Unable to connect to the server.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <main className="create-election-page">
      <div className="create-election-header">
        <span>ADMINISTRATION PORTAL</span>
        <h1>Manage Elections</h1>
        <p>Create, update and manage your elections.</p>
      </div>

      <form className="election-form-card" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Election" : "Create New Election"}</h2>

        <p className="election-form-description">
          Enter the election details below.
        </p>

        <div className="election-form-group">
          <label>Election Title</label>
          <input
            type="text"
            name="title"
            placeholder="Example: College Student Election 2027"
            value={form.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="election-form-group">
          <label>Description</label>
          <textarea
            name="description"
            placeholder="Describe the purpose of this election..."
            value={form.description}
            onChange={handleChange}
            rows="4"
          />
        </div>

        <div className="election-date-grid">
          <div className="election-form-group">
            <label>Start Date & Time</label>
            <input
              type="datetime-local"
              name="start_date"
              value={form.start_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="election-form-group">
            <label>End Date & Time</label>
            <input
              type="datetime-local"
              name="end_date"
              value={form.end_date}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {error && <div className="login-error">{error}</div>}
        {message && <p className="candidate-success">{message}</p>}

        <div className="election-form-actions">
          <button
            type="button"
            className="election-cancel-button"
            onClick={() => editingId ? cancelEdit() : navigate("/admin")}
          >
            {editingId ? "Cancel Edit" : "Cancel"}
          </button>

          <button
            type="submit"
            className="election-create-button"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : editingId
                ? "Update Election →"
                : "Create Election →"}
          </button>
        </div>
      </form>

      <section className="candidate-list-section">
        <h2>Existing Elections</h2>

        {elections.length === 0 ? (
          <p>No elections available.</p>
        ) : (
          <div className="managed-candidate-grid">
            {elections.map((election) => (
              <article className="managed-candidate-card" key={election.id}>
                <h3>{election.title}</h3>

                <p>{election.description || "No description provided."}</p>

                <span>
                  <strong>Start:</strong> {formatDate(election.start_date)}
                </span>

                <span>
                  <strong>End:</strong> {formatDate(election.end_date)}
                </span>

                <span>
                  <strong>Status:</strong> {election.status}
                </span>

                <div className="candidate-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(election)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(election.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default CreateElection;
