
const pool = require("../config/db");

// Create Election
const createElection = async (req, res) => {
    try {
        const {
            title,
            description,
            start_date,
            end_date
        } = req.body;

        if (!title || !start_date || !end_date) {
            return res.status(400).json({
                message: "Title, start date and end date are required"
            });
        }

        if (new Date(end_date) <= new Date(start_date)) {
            return res.status(400).json({
                message: "End date must be after start date"
            });
        }

        const result = await pool.query(
            `INSERT INTO elections
            (title, description, start_date, end_date)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [title, description || null, start_date, end_date]
        );

        res.status(201).json({
            message: "Election created successfully",
            election: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Get All Elections

// Get All Elections with Automatic Status
const getElections = async (req, res) => {
    try {
        // Automatically update election statuses
        await pool.query(`
            UPDATE elections
            SET status = CASE
                WHEN CURRENT_TIMESTAMP < start_date THEN 'upcoming'
                WHEN CURRENT_TIMESTAMP >= end_date THEN 'completed'
                ELSE 'active'
            END
        `);

        // Fetch updated elections
        const result = await pool.query(
            `SELECT * FROM elections
             ORDER BY created_at DESC`
        );

        res.json({
            message: "Elections fetched successfully",
            elections: result.rows
        });

    } catch (error) {
        console.error("Election fetching error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Update Election
const updateElection = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            title,
            description,
            start_date,
            end_date
        } = req.body;

        if (!title || !start_date || !end_date) {
            return res.status(400).json({
                message: "Title, start date and end date are required"
            });
        }

        if (
            Number.isNaN(new Date(start_date).getTime()) ||
            Number.isNaN(new Date(end_date).getTime()) ||
            new Date(end_date) <= new Date(start_date)
        ) {
            return res.status(400).json({
                message: "Please provide valid dates. End date must be after start date."
            });
        }

        const result = await pool.query(
            `UPDATE elections
             SET title = $1,
                 description = $2,
                 start_date = $3,
                 end_date = $4
             WHERE id = $5
             RETURNING *`,
            [title, description || null, start_date, end_date, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Election not found"
            });
        }

        res.json({
            message: "Election updated successfully",
            election: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// Delete Election
const deleteElection = async (req, res) => {
    try {
        const { id } = req.params;

        const existingVotes = await pool.query(
            `SELECT id FROM votes
             WHERE election_id = $1
             LIMIT 1`,
            [id]
        );

        if (existingVotes.rows.length > 0) {
            return res.status(409).json({
                message: "Cannot delete an election that has voting records"
            });
        }

        const result = await pool.query(
            `DELETE FROM elections
             WHERE id = $1
             RETURNING id`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Election not found"
            });
        }

        res.json({
            message: "Election deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    createElection,
    getElections,
    updateElection,
    deleteElection
};
