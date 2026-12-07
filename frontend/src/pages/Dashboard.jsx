
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const navigate = useNavigate();

  const [elections, setElections] = useState([]);
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [votesLoading, setVotesLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    const fetchElections = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/elections", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.ok) setElections(data.elections || []);
      } catch (error) {
        console.error("Unable to fetch elections:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchVotingHistory = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/votes/my-votes",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await response.json();
        if (response.ok) setVotes(data.votes || []);
      } catch (error) {
        console.error("Unable to fetch voting history:", error);
      } finally {
        setVotesLoading(false);
      }
    };

    fetchElections();
    fetchVotingHistory();
  }, []);

  const now = new Date();

  const activeElections = elections.filter(
    (election) =>
      election.status === "active" &&
      new Date(election.start_date) <= now &&
      new Date(election.end_date) >= now
  );

  const upcomingElections = elections.filter(
    (election) => new Date(election.start_date) > now
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="voter-dashboard">
      <section className="voter-hero">
        <div className="voter-hero-content">
          <span className="voter-tag">VOTER PORTAL</span>
          <h1>Welcome back, {user?.full_name || "Voter"}!</h1>
          <p>
            Your voice matters. Participate in elections and make your choice count.
          </p>
          <button onClick={() => navigate("/elections")}>
            Explore Elections →
          </button>
        </div>
        <div className="voter-hero-icon">🗳️</div>
      </section>

      <section className="voter-section">
        <div className="voter-section-heading">
          <div>
            <h2>Your Dashboard</h2>
            <p>Everything you need in one place.</p>
          </div>
          <span className="voter-status">● Account Active</span>
        </div>

        <div className="voter-cards">
          <div className="voter-card">
            <div className="voter-card-icon blue-icon">🗳️</div>
            <h3>Available Elections</h3>
            <p>Explore active elections, review candidates and cast your vote.</p>
            <button onClick={() => navigate("/elections")}>
              View Elections →
            </button>
          </div>

          <div className="voter-card">
            <div className="voter-card-icon green-icon">📊</div>
            <h3>Election Results</h3>
            <p>View election results and compare candidate vote counts.</p>
            <button onClick={() => navigate("/results")}>
              View Results →
            </button>
          </div>
        </div>
      </section>

      <section className="voter-section">
        <div className="voter-section-heading">
          <div>
            <h2>Election Overview</h2>
            <p>Live information about available elections.</p>
          </div>
        </div>

        <div className="voter-cards">
          <div className="voter-card">
            <div className="voter-card-icon blue-icon">🗳️</div>
            <h3>Total Elections</h3>
            <p className="voter-stat-number">
              {loading ? "..." : elections.length}
            </p>
            <span>Registered elections</span>
          </div>

          <div className="voter-card">
            <div className="voter-card-icon green-icon">🟢</div>
            <h3>Active Elections</h3>
            <p className="voter-stat-number">
              {loading ? "..." : activeElections.length}
            </p>
            <span>Currently accepting votes</span>
          </div>

          <div className="voter-card">
            <div className="voter-card-icon blue-icon">📅</div>
            <h3>Upcoming Elections</h3>
            <p className="voter-stat-number">
              {loading ? "..." : upcomingElections.length}
            </p>
            <span>Scheduled for the future</span>
          </div>
          <div className="voter-card">
            <div className="voter-card-icon green-icon">✓</div>
            <h3>Votes Submitted</h3>
            <p className="voter-stat-number">
              {votesLoading ? "..." : votes.length}
            </p>
            <span>Your submitted votes</span>
          </div>
        </div>
      </section>

      {/* My Voting Activity */}
      <section className="voter-profile">
        <div className="voter-profile-heading">
          <div>
            <h2>My Voting Activity</h2>
            <p>Track your submitted votes.</p>
          </div>
          <div className="profile-avatar">🗳️</div>
        </div>

        {votesLoading ? (
          <p>Loading your voting activity...</p>
        ) : votes.length === 0 ? (
          <div className="voting-empty">
            <h3>No voting activity yet</h3>
            <p>You have not submitted a vote in any election.</p>
            <button onClick={() => navigate("/elections")}>
              Explore Elections →
            </button>
          </div>
        ) : (
          <div className="voting-history-list">
            {votes.map((vote) => (
              <div className="voting-history-card" key={vote.election_id}>
                <div>
                  <h3>{vote.election_title}</h3>
                  <p>
                    Voted on:{" "}
                    {new Date(vote.voted_at).toLocaleString()}
                  </p>
                </div>
                <span className="voting-success">✓ Vote Submitted</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Account Information */}
      <section className="voter-profile">
        <div className="voter-profile-heading">
          <div>
            <h2>Account Information</h2>
            <p>Your registered account details.</p>
          </div>
          <div className="profile-avatar">
            {user?.full_name?.charAt(0)?.toUpperCase() || "V"}
          </div>
        </div>

        <div className="voter-profile-details">
          <div>
            <span>FULL NAME</span>
            <strong>{user?.full_name || "Not available"}</strong>
          </div>
          <div>
            <span>EMAIL ADDRESS</span>
            <strong>{user?.email || "Not available"}</strong>
          </div>
          <div>
            <span>ACCOUNT ROLE</span>
            <strong>{user?.role || "Voter"}</strong>
          </div>
        </div>
      </section>

      <div className="voter-footer">
        <p>Thank you for being part of VoteSecure.</p>
        <button onClick={handleLogout}>Logout ↗</button>
      </div>
    </div>
  );
}

export default Dashboard;
