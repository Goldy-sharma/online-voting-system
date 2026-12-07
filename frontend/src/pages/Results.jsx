
import { useEffect, useState } from "react";

function Results() {
    const [elections, setElections] = useState([]);
    const [selectedElection, setSelectedElection] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "null");
    const isAdmin = user?.role === "admin";

    useEffect(() => {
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
                    setErrorMessage(data.message || "Failed to fetch elections.");
                    return;
                }

                setElections(data.elections || []);
            } catch (error) {
                console.error(error);
                setErrorMessage("Unable to fetch elections.");
            }
        };

        fetchElections();
    }, []);

    const fetchResults = async (electionId) => {
        if (!electionId) {
            setResults([]);
            setErrorMessage("");
            return;
        }

        setLoading(true);
        setResults([]);
        setErrorMessage("");

        try {
            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:5000/api/results/${electionId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setErrorMessage(data.message || "Unable to load results.");
                return;
            }

            setResults(data.results || []);
        } catch (error) {
            console.error(error);
            setErrorMessage("Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    const totalVotes = results.reduce(
        (total, candidate) =>
            total + Number(candidate.total_votes),
        0
    );

    return (
        <div className="results-page">

            <div className="results-header">
                <span className="results-label">
                    ELECTION ANALYTICS
                </span>

                <h1>Election Results</h1>

                <p>
                    View election outcomes and candidate vote distribution.
                </p>
            </div>

            <div className="results-selector">
                <label htmlFor="election-select">
                    Select Election
                </label>

                <select
                    id="election-select"
                    value={selectedElection}
                    onChange={(e) => {
                        const electionId = e.target.value;
                        setSelectedElection(electionId);
                        fetchResults(electionId);
                    }}
                >
                    <option value="">Choose an election</option>

                    {elections.map((election) => (
                        <option key={election.id} value={election.id}>
                            {election.title}
                        </option>
                    ))}
                </select>
            </div>

            {loading && (
                <div className="results-message">
                    Loading election results...
                </div>
            )}

            {!loading && errorMessage && (
                <div className="results-message">
                    <h3>
                        {errorMessage.includes("only after the election ends")
                            ? "Results Not Yet Available"
                            : "Unable to Display Results"}
                    </h3>
                    <p>{errorMessage}</p>
                </div>
            )}

            {!loading && !errorMessage && selectedElection && results.length > 0 && (
                <>
                    <div className="results-summary">
                        <div>
                            <span className="summary-label">
                                TOTAL VOTES
                            </span>

                            <h2>{totalVotes}</h2>

                            <p>Votes recorded in this election</p>
                        </div>

                        <div className="summary-icon">
                            📊
                        </div>
                    </div>

                    <div className="results-section-heading">
                        <h2>Candidate Results</h2>
                        <p>Vote distribution by candidate</p>
                    </div>

                    <div className="results-grid">
                        {results.map((candidate, index) => {
                            const votes = Number(candidate.total_votes);

                            const percentage = totalVotes > 0
                                ? (votes / totalVotes) * 100
                                : 0;

                            return (
                                <div
                                    className="result-card"
                                    key={candidate.candidate_id}
                                >
                                    <div className="result-card-top">
                                        <div className="result-avatar">
                                            {candidate.full_name
                                                ?.charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <span className="candidate-number">
                                            CANDIDATE {index + 1}
                                        </span>
                                    </div>

                                    <h3>{candidate.full_name}</h3>

                                    <span className="result-party">
                                        {candidate.party_name}
                                    </span>

                                    <div className="result-vote-info">
                                        <span>Total Votes</span>
                                        <strong>{votes}</strong>
                                    </div>

                                    <div className="result-vote-info">
                                        <span>Vote Percentage</span>
                                        <strong>{percentage.toFixed(1)}%</strong>
                                    </div>

                                    <div className="result-progress">
                                        <div
                                            className="result-progress-fill"
                                            style={{
                                                width: `${percentage}%`
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {!loading && !errorMessage && selectedElection && results.length === 0 && (
                <div className="results-message">
                    No candidates found for this election.
                </div>
            )}

            {!selectedElection && !loading && (
                <div className="results-message">
                    Select an election above to view its results.
                </div>
            )}

        </div>
    );
}

export default Results;
