const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


// REGISTER USER
exports.register = async (req, res) => {

    const { full_name, address, email, password, role } = req.body;

    try {

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
        INSERT INTO users(full_name, address, email, password, role)
        VALUES (?, ?, ?, ?, ?)
        `;

        db.query(
            sql,
            [full_name, address, email, hashedPassword, role],
            (err, result) => {

                if(err){
                    return res.status(500).json(err);
                }

                res.status(201).json({
                    message: "User registered successfully"
                });

            }
        );

    } catch(error){

        res.status(500).json(error);

    }

};



// LOGIN USER
exports.login = (req, res) => {

    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], async (err, result) => {

        if(err){
            return res.status(500).json(err);
        }

        if(result.length === 0){

            return res.status(401).json({
                message: "Invalid email"
            });

        }

        const user = result[0];

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch){

            return res.status(401).json({
                message: "Invalid password"
            });

        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    });

};



// GET ALL USERS
exports.getUsers = (req, res) => {

    db.query(
        "SELECT id, full_name, address, email, role, created_at FROM users",
        (err, result) => {

            if(err){
                return res.status(500).json(err);
            }

            res.status(200).json(result);

        }
    );

};



// GET SINGLE USER
exports.getUser = (req, res) => {

    const id = req.params.id;

    // Authorization
    if(req.user.role !== 'admin' && req.user.id != id){

        return res.status(403).json({
            message: "You can only access your own account"
        });

    }

    db.query(
        `
        SELECT id, full_name, address, email, role, created_at
        FROM users
        WHERE id = ?
        `,
        [id],
        (err, result) => {

            if(err){
                return res.status(500).json(err);
            }

            if(result.length === 0){

                return res.status(404).json({
                    message: "User not found"
                });

            }

            res.status(200).json(result[0]);

        }
    );

};



// UPDATE USER
exports.updateUser = async (req, res) => {

    const id = req.params.id;

    // Authorization
    if(req.user.role !== 'admin' && req.user.id != id){

        return res.status(403).json({
            message: "You can only update your own account"
        });

    }

    const {
        full_name,
        address,
        email,
        password
    } = req.body;

    try {

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
        UPDATE users
        SET
        full_name=?,
        address=?,
        email=?,
        password=?,
        updated_at = CURRENT_TIMESTAMP
        WHERE id=?
        `;

        db.query(
            sql,
            [
                full_name,
                address,
                email,
                hashedPassword,
                id
            ],
            (err, result) => {

                if(err){
                    return res.status(500).json(err);
                }

                res.status(200).json({
                    message: "User updated successfully"
                });

            }
        );

    } catch(error){

        res.status(500).json(error);

    }

};



// DELETE USER
exports.deleteUser = (req, res) => {

    const id = req.params.id;

    // Authorization
    if(req.user.role !== 'admin' && req.user.id != id){

        return res.status(403).json({
            message: "You can only delete your own account"
        });

    }

    db.query(
        "DELETE FROM users WHERE id=?",
        [id],
        (err, result) => {

            if(err){
                return res.status(500).json(err);
            }

            res.status(200).json({
                message: "User deleted successfully"
            });

        }
    );

};