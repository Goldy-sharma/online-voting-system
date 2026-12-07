
const pool = require("../config/db");

// Add Candidate
const addCandidate = async (req, res) => {
    try {
        const {
            election_id,
            full_name,
            party_name,
            manifesto
        } = req.body;

        if (!election_id || !full_name || !full_name.trim()) {
            return res.status(400).json({
                message: "Election ID and candidate name are required"
            });
        }

        const election = await pool.query(
            "SELECT id FROM elections WHERE id = $1",
            [election_id]
        );

        if (election.rows.length === 0) {
            return res.status(404).json({
                message: "Election not found"
            });
        }

        const result = await pool.query(
            `INSERT INTO candidates
            (election_id, full_name, party_name, manifesto)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [
                election_id,
                full_name.trim(),
                party_name || null,
                manifesto || null
            ]
        );

        res.status(201).json({
            message: "Candidate added successfully",
            candidate: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Candidate already exists in this election"
            });
        }

        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};


// Get Candidates by Election
const getCandidates = async (req, res) => {
    try {
        const { election_id } = req.params;

        const result = await pool.query(
            `SELECT id, election_id, full_name, party_name, manifesto
             FROM candidates
             WHERE election_id = $1
             ORDER BY id`,
            [election_id]
        );

        res.json({
            message: "Candidates fetched successfully",
            candidates: result.rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};


// Update Candidate
const updateCandidate = async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, party_name, manifesto } = req.body;

        if (!full_name || !full_name.trim()) {
            return res.status(400).json({
                message: "Candidate name is required"
            });
        }

        const result = await pool.query(
            `UPDATE candidates
             SET full_name = $1,
                 party_name = $2,
                 manifesto = $3
             WHERE id = $4
             RETURNING *`,
            [
                full_name.trim(),
                party_name || null,
                manifesto || null,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Candidate not found"
            });
        }

        res.json({
            message: "Candidate updated successfully",
            candidate: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Another candidate with this name already exists in this election"
            });
        }

        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};


// Delete Candidate
const deleteCandidate = async (req, res) => {
    try {
        const { id } = req.params;

        // Prevent deleting a candidate who has received votes.
        const existingVotes = await pool.query(
            "SELECT id FROM votes WHERE candidate_id = $1 LIMIT 1",
            [id]
        );

        if (existingVotes.rows.length > 0) {
            return res.status(409).json({
                message: "Cannot delete a candidate who has received votes"
            });
        }

        const result = await pool.query(
            "DELETE FROM candidates WHERE id = $1 RETURNING id",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Candidate not found"
            });
        }

        res.json({
            message: "Candidate deleted successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};


module.exports = {
    addCandidate,
    getCandidates,
    updateCandidate,
    deleteCandidate
};
