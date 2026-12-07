
import { useEffect, useState } from "react";

function ManageCandidates() {
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState("");
  const [candidates, setCandidates] = useState([]);

  const [form, setForm] = useState({
    full_name: "",
    party_name: "",
    manifesto: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch("http://localhost:5000/api/elections", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => response.json())
      .then((data) => setElections(data.elections || []))
      .catch(() => setError("Unable to load elections."));
  }, [token]);

  const fetchCandidates = async (electionId) => {
    setSelectedElection(electionId);
    setCandidates([]);
    setMessage("");
    setError("");
    setEditingId(null);
    setForm({ full_name: "", party_name: "", manifesto: "" });

    if (!electionId) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/candidates/election/${electionId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to load candidates.");
        return;
      }

      setCandidates(data.candidates || []);
    } catch {
      setError("Unable to connect to the server.");
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!selectedElection) {
      setError("Please select an election.");
      return;
    }

    setLoading(true);

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `http://localhost:5000/api/candidates/${editingId}`
          : "http://localhost:5000/api/candidates",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(
            isEditing
              ? form
              : { election_id: Number(selectedElection), ...form }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to save candidate.");
        return;
      }

      setMessage(
        isEditing
          ? "Candidate updated successfully!"
          : "Candidate added successfully!"
      );

      setEditingId(null);
      setForm({ full_name: "", party_name: "", manifesto: "" });
      await fetchCandidates(selectedElection);
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (candidate) => {
    setEditingId(candidate.id);
    setForm({
      full_name: candidate.full_name || "",
      party_name: candidate.party_name || "",
      manifesto: candidate.manifesto || "",
    });
    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (candidateId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this candidate?"
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/candidates/${candidateId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to delete candidate.");
        return;
      }

      setMessage("Candidate deleted successfully!");
      await fetchCandidates(selectedElection);
    } catch {
      setError("Unable to connect to the server.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ full_name: "", party_name: "", manifesto: "" });
    setMessage("");
    setError("");
  };

  return (
    <main className="manage-candidates-page">
      <header className="manage-candidates-header">
        <span>ADMINISTRATION PORTAL</span>
        <h1>Manage Candidates</h1>
        <p>Add, edit and manage candidate information.</p>
      </header>

      <section className="candidate-form-card">
        <h2>Select Election</h2>

        <select
          value={selectedElection}
          onChange={(e) => fetchCandidates(e.target.value)}
          required
        >
          <option value="">Choose an election</option>
          {elections.map((election) => (
            <option key={election.id} value={election.id}>
              {election.title}
            </option>
          ))}
        </select>

        <h2 className="candidate-form-title">
          {editingId ? "Edit Candidate" : "Add New Candidate"}
        </h2>

        <form onSubmit={handleSubmit}>
          <label>Candidate Name</label>
          <input
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            placeholder="Enter candidate name"
            required
          />

          <label>Party Name</label>
          <input
            name="party_name"
            value={form.party_name}
            onChange={handleChange}
            placeholder="Enter party name"
          />

          <label>Manifesto</label>
          <textarea
            name="manifesto"
            value={form.manifesto}
            onChange={handleChange}
            placeholder="Enter candidate manifesto"
            rows="4"
          />

          {message && <p className="candidate-success">{message}</p>}
          {error && <p className="candidate-error">{error}</p>}

          <button type="submit" disabled={loading || !selectedElection}>
            {loading
              ? "Saving..."
              : editingId
                ? "Update Candidate →"
                : "Add Candidate →"}
          </button>

          {editingId && (
            <button type="button" onClick={cancelEdit}>
              Cancel Edit
            </button>
          )}
        </form>
      </section>

      <section className="candidate-list-section">
        <h2>Existing Candidates</h2>

        {!selectedElection ? (
          <p>Select an election to view its candidates.</p>
        ) : candidates.length === 0 ? (
          <p>No candidates added to this election yet.</p>
        ) : (
          <div className="managed-candidate-grid">
            {candidates.map((candidate) => (
              <article className="managed-candidate-card" key={candidate.id}>
                <h3>{candidate.full_name}</h3>
                <p>{candidate.party_name || "Independent"}</p>
                <span>
                  {candidate.manifesto || "No manifesto provided."}
                </span>

                <div className="candidate-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(candidate)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(candidate.id)}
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

export default ManageCandidates;
