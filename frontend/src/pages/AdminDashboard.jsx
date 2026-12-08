import API_URL from "../api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [stats, setStats] = useState({
    total_elections: 0,
    total_candidates: 0,
    total_voters: 0,
    total_votes: 0,
    upcoming_elections: 0,
    active_elections: 0,
    completed_elections: 0,
  });

  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(
          `${API_URL}/admin/stats`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const data = await response.json();

        if (response.ok) {
          setStats(data.stats);
          setRecentActivity(data.recentActivity || []);
        }
      } catch (error) {
        console.error("Unable to fetch statistics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { title: "Total Elections", value: stats.total_elections, icon: "🗳️" },
    { title: "Total Candidates", value: stats.total_candidates, icon: "👥" },
    { title: "Registered Voters", value: stats.total_voters, icon: "👤" },
    { title: "Total Votes Cast", value: stats.total_votes, icon: "📊" },
  ];

  const electionCards = [
    { title: "Upcoming Elections", value: stats.upcoming_elections, icon: "🕒" },
    { title: "Active Elections", value: stats.active_elections, icon: "🟢" },
    { title: "Completed Elections", value: stats.completed_elections, icon: "🏁" },
  ];

  return (
    <main className="admin-dashboard">
      <section className="admin-hero">
        <div>
          <span className="admin-eyebrow">ADMINISTRATION PORTAL</span>
          <h1>Welcome back, {user?.full_name || "Administrator"}!</h1>
          <p>
            Manage your elections, candidates and voting activities
            from one central dashboard.
          </p>
        </div>
        <div className="admin-hero-icon">⚙️</div>
      </section>
      {/* Dashboard Overview */}
      <section className="admin-content">
        <div className="admin-heading">
          <div>
            <h2>Dashboard Overview</h2>
            <p>Live statistics from your voting system.</p>
          </div>
          <span className="admin-active">● Admin Account</span>
        </div>

        <div className="admin-stats-grid">
          {statCards.map((card) => (
            <div className="admin-stat-card" key={card.title}>
              <div className="admin-stat-icon">{card.icon}</div>
              <div>
                <p>{card.title}</p>
                <h2>{loading ? "..." : card.value}</h2>
              </div>
            </div>
          ))}
        </div>
        {/* Election Monitoring */}
        <div className="admin-heading admin-task-heading">
          <div>
            <h2>Election Monitoring</h2>
            <p>Track elections according to their current status.</p>
          </div>
        </div>

        <div className="admin-stats-grid">
          {electionCards.map((card) => (
            <div className="admin-stat-card" key={card.title}>
              <div className="admin-stat-icon">{card.icon}</div>
              <div>
                <p>{card.title}</p>
                <h2>{loading ? "..." : card.value}</h2>
              </div>
            </div>
          ))}
        </div>


        {/* management tools */}
        <div className="admin-heading admin-task-heading">
          <div>
            <h2>Management Tools</h2>
            <p>Choose a task to manage your voting platform.</p>
          </div>
        </div>

        <div className="admin-card-grid">
          <div className="admin-card">
            <div className="admin-card-icon admin-blue">🗳️</div>
            <h3>Create Election</h3>
            <p>Create, schedule and organize new elections.</p>
            <button onClick={() => navigate("/admin/elections")}>
              Create Election →
            </button>
          </div>

          <div className="admin-card">
            <div className="admin-card-icon admin-green">👥</div>
            <h3>Manage Candidates</h3>
            <p>Add and manage candidates for your elections.</p>
            <button onClick={() => navigate("/admin/candidates")}>
              Manage Candidates →
            </button>
          </div>

          <div className="admin-card">
            <div className="admin-card-icon admin-purple">👤</div>
            <h3>Manage Users</h3>
            <p>View, search and manage registered voters.</p>
            <button onClick={() => navigate("/admin/users")}>
              Manage Users →
            </button>
          </div>
          
          <div className="admin-card">
            <div className="admin-card-icon admin-purple">📊</div>
            <h3>Election Results</h3>
            <p>Monitor election results and candidate votes.</p>
            <button onClick={() => navigate("/results")}>
              View Results →
            </button>
          </div>
        </div>
      </section>

      {/* Recent Voting Activity */}
      <div className="admin-heading admin-task-heading">
        <div>
          <h2>Recent Voting Activity</h2>
          <p>Latest voting submissions from registered voters.</p>
        </div>
        <span className="admin-active">
          {recentActivity.length} Recent Votes
        </span>
      </div>

      <div className="admin-activity-table-wrapper">
        {loading ? (
          <p className="admin-activity-message">Loading voting activity...</p>
        ) : recentActivity.length === 0 ? (
          <p className="admin-activity-message">
            No voting activity available yet.
          </p>
        ) : (
          <table className="admin-activity-table">
            <thead>
              <tr>
                <th>VOTER NAME</th>
                <th>ELECTION</th>
                <th>VOTING DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {recentActivity.map((activity, index) => (
                <tr key={`${activity.voted_at}-${index}`}>
                  <td>{activity.voter_name}</td>
                  <td>{activity.election_title}</td>
                  <td>
                    {new Date(activity.voted_at).toLocaleString()}
                  </td>
                  <td>
                    <span className="admin-vote-status">
                      ✓ Submitted
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>



      <section className="admin-note">
        <span>🛡️</span>
        <div>
          <strong>Administrator Access</strong>
          <p>You are logged in with administrator privileges.</p>
        </div>
      </section>
    </main>
  );
}

export default AdminDashboard;
