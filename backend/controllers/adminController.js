
const pool = require("../config/db");

const getAdminStats = async (req, res) => {
    try {
        // Update election statuses automatically
        await pool.query(`
            UPDATE elections
            SET status = CASE
                WHEN CURRENT_TIMESTAMP < start_date THEN 'upcoming'
                WHEN CURRENT_TIMESTAMP >= end_date THEN 'completed'
                ELSE 'active'
            END
        `);

        // Fetch dashboard statistics
        const result = await pool.query(`
            SELECT
                (SELECT COUNT(*) FROM elections)::INTEGER AS total_elections,
                (SELECT COUNT(*) FROM candidates)::INTEGER AS total_candidates,
                (SELECT COUNT(*) FROM users WHERE role = 'voter')::INTEGER AS total_voters,
                (SELECT COUNT(*) FROM votes)::INTEGER AS total_votes,
                (SELECT COUNT(*) FROM elections WHERE status = 'upcoming')::INTEGER AS upcoming_elections,
                (SELECT COUNT(*) FROM elections WHERE status = 'active')::INTEGER AS active_elections,
                (SELECT COUNT(*) FROM elections WHERE status = 'completed')::INTEGER AS completed_elections
        `);

        // Fetch recent voting activity
        const activityResult = await pool.query(`
            SELECT
                u.full_name AS voter_name,
                e.title AS election_title,
                v.voted_at
            FROM votes v
            JOIN users u ON v.user_id = u.id
            JOIN elections e ON v.election_id = e.id
            ORDER BY v.voted_at DESC
            LIMIT 10
        `);

        res.status(200).json({
            message: "Admin statistics fetched successfully",
            stats: result.rows[0],
            recentActivity: activityResult.rows
        });

    } catch (error) {
        console.error("Admin statistics error:", error);

        res.status(500).json({
            message: "Unable to fetch admin statistics"
        });
    }
};


// Get All Registered Users
const getAllUsers = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                full_name,
                email,
                role,
                created_at
            FROM users
            ORDER BY created_at DESC
        `);

        res.status(200).json({
            message: "Users fetched successfully",
            users: result.rows
        });

    } catch (error) {
        console.error("Fetch users error:", error);

        res.status(500).json({
            message: "Unable to fetch registered users"
        });
    }
};


// Delete Registered User
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        // Check whether user exists
        const userResult = await pool.query(
            "SELECT id, role FROM users WHERE id = $1",
            [id]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Prevent deletion of administrator accounts
        if (userResult.rows[0].role === "admin") {
            return res.status(403).json({
                message: "Administrator accounts cannot be deleted"
            });
        }

        // Prevent deletion if the user has voted
        const voteResult = await pool.query(
            "SELECT id FROM votes WHERE user_id = $1 LIMIT 1",
            [id]
        );

        if (voteResult.rows.length > 0) {
            return res.status(409).json({
                message: "This user has voting records and cannot be deleted"
            });
        }

        await pool.query(
            "DELETE FROM users WHERE id = $1",
            [id]
        );

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        console.error("Delete user error:", error);

        res.status(500).json({
            message: "Unable to delete user"
        });
    }
};


module.exports = { getAdminStats, getAllUsers, deleteUser };