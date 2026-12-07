const pool = require("../config/db");

// Cast Vote
const castVote = async (req, res) => {
    try {
        const { election_id, candidate_id } = req.body;

        // Get voter ID from JWT token
        const user_id = req.user.id;

        if (!election_id || !candidate_id) {
            return res.status(400).json({
                message: "Election ID and Candidate ID are required"
            });
        }

        // Check whether election exists and is active
        const election = await pool.query(
            `SELECT * FROM elections
             WHERE id = $1
             AND status = 'active'
             AND CURRENT_TIMESTAMP BETWEEN start_date AND end_date`,
            [election_id]
        );

        if (election.rows.length === 0) {
            return res.status(400).json({
                message: "Election is not active or does not exist"
            });
        }

        // Check whether candidate belongs to this election
        const candidate = await pool.query(
            `SELECT id FROM candidates
             WHERE id = $1 AND election_id = $2`,
            [candidate_id, election_id]
        );

        if (candidate.rows.length === 0) {
            return res.status(400).json({
                message: "Invalid candidate for this election"
            });
        }

        // Save vote
        const result = await pool.query(
            `INSERT INTO votes (user_id, election_id, candidate_id)
             VALUES ($1, $2, $3)
             RETURNING id, election_id, candidate_id, voted_at`,
            [user_id, election_id, candidate_id]
        );

        res.status(201).json({
            message: "Vote cast successfully",
            vote: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "You have already voted in this election"
            });
        }

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
// Get Voter Voting History
const getMyVotes = async (req, res) => {
    try {
        const user_id = req.user.id;

        const result = await pool.query(
            `SELECT
                v.election_id,
                e.title AS election_title,
                v.voted_at
             FROM votes v
             JOIN elections e ON v.election_id = e.id
             WHERE v.user_id = $1
             ORDER BY v.voted_at DESC`,
            [user_id]
        );

        res.status(200).json({
            message: "Voting history fetched successfully",
            votes: result.rows
        });

    } catch (error) {
        console.error("Voting history error:", error);

        res.status(500).json({
            message: "Unable to fetch voting history"
        });
    }
};
module.exports = { castVote, getMyVotes };