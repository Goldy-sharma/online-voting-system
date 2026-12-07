
import { useEffect, useState } from "react";

function Elections() {
    const [elections, setElections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [candidates, setCandidates] = useState({});

    // Cast Vote
    const castVote = async (electionId, candidateId) => {
        const confirmVote = window.confirm(
            "Are you sure you want to vote for this candidate? You cannot change your vote later."
        );

        if (!confirmVote) return;

        try {
            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/votes",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        election_id: electionId,
                        candidate_id: candidateId,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Failed to cast vote");
                return;
            }

            alert("Your vote has been submitted successfully!");

        } catch (error) {
            console.error(error);
            alert("Unable to connect to backend");
        }
    };

    // Fetch Elections and Candidates
    useEffect(() => {
        const fetchCandidates = async (electionId) => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(
                    `http://localhost:5000/api/candidates/election/${electionId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    alert(data.message || "Failed to fetch candidates");
                    return;
                }

                setCandidates((previous) => ({
                    ...previous,
                    [electionId]: data.candidates || [],
                }));

            } catch (error) {
                console.error(error);
                alert("Unable to fetch candidates");
            }
        };

        const fetchElections = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(
                    "http://localhost:5000/api/elections",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    alert(data.message || "Failed to fetch elections");
                    return;
                }

                setElections(data.elections || []);

                (data.elections || []).forEach((election) => {
                    fetchCandidates(election.id);
                });

            } catch (error) {
                console.error(error);
                alert("Unable to connect to backend");
            } finally {
                setLoading(false);
            }
        };

        fetchElections();
    }, []);

    if (loading) {
        return (
            <div className="elections-page">
                <h2>Loading elections...</h2>
            </div>
        );
    }

    return (
        <div className="elections-page">

            {/* Page Heading */}
            <div className="elections-header">
                <span className="elections-label">VOTER PORTAL</span>
                <h1>Explore Elections</h1>
                <p>
                    Make your voice count. Explore candidates
                    and participate in available elections.
                </p>
            </div>

            {elections.length === 0 ? (
                <div className="empty-elections">
                    <h2>No Elections Available</h2>
                    <p>There are currently no elections to display.</p>
                </div>
            ) : (
                elections.map((election) => (
                    <section className="election-section" key={election.id}>

                        {/* Election Information */}
                        <div className="election-banner">
                            <div>
                                <span className="election-small-label">
                                    CURRENT ELECTION
                                </span>

                                <h2>{election.title}</h2>
                                <p>{election.description}</p>
                            </div>

                            <span className={`election-status ${election.status}`}>
                                {election.status}
                            </span>
                        </div>

                        {/* Candidates */}
                        <div className="candidates-heading">
                            <h2>Meet the Candidates</h2>
                            <p>Review their details before casting your vote.</p>
                        </div>

                        {!candidates[election.id] ? (
                            <p>Loading candidates...</p>
                        ) : candidates[election.id].length === 0 ? (
                            <p>No candidates available for this election.</p>
                        ) : (
                            <div className="candidate-grid">

                                {candidates[election.id].map((candidate) => (
                                    <div className="candidate-card" key={candidate.id}>

                                        <div className="candidate-avatar">
                                            {candidate.full_name?.charAt(0).toUpperCase()}
                                        </div>

                                        <h3>{candidate.full_name}</h3>

                                        <span className="candidate-party">
                                            {candidate.party_name}
                                        </span>

                                        <div className="candidate-manifesto">
                                            <h4>Candidate Manifesto</h4>
                                            <p>
                                                {candidate.manifesto || "No manifesto provided."}
                                            </p>
                                        </div>

                                        <button
                                            className="vote-button"
                                            disabled={election.status !== "active"}
                                            onClick={() =>
                                                castVote(election.id, candidate.id)
                                            }
                                        >
                                            {election.status === "active"
                                                ? "Cast Your Vote →"
                                                : "Voting Unavailable"}
                                        </button>

                                    </div>
                                ))}

                            </div>
                        )}

                    </section>
                ))
            )}

        </div>
    );
}

export default Elections;
