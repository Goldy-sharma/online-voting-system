
const pool = require("../config/db");

// Get Election Results
const getElectionResults = async (req, res) => {
    try {
        const { election_id } = req.params;

        // Check whether election exists
        const electionResult = await pool.query(
            "SELECT id, status, end_date FROM elections WHERE id = $1",
            [election_id]
        );

        if (electionResult.rows.length === 0) {
            return res.status(404).json({
                message: "Election not found"
            });
        }

        const election = electionResult.rows[0];
        console.log("Logged-in role:", req.user.role);
        console.log("Election end date:", election.end_date);
        console.log("Current server date:", new Date());

        // Only admins can see live results
        // Voters can see results after election ends
        if (
            req.user.role !== "admin" &&
            new Date(election.end_date) > new Date()
        ) {
            return res.status(403).json({
                message: "Election results are available only after the election ends."
            });
        }

        // Fetch candidate vote counts
        const result = await pool.query(
            `SELECT
                c.id AS candidate_id,
                c.full_name,
                c.party_name,
                COUNT(v.id)::INTEGER AS total_votes
             FROM candidates c
             LEFT JOIN votes v
                ON c.id = v.candidate_id
                AND c.election_id = v.election_id
             WHERE c.election_id = $1
             GROUP BY c.id, c.full_name, c.party_name
             ORDER BY total_votes DESC`,
            [election_id]
        );

        res.json({
            message: "Election results fetched successfully",
            results: result.rows
        });

    } catch (error) {
        console.error("Election results error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = { getElectionResults };
