const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {

    const authHeader = req.header('Authorization');

    if(!authHeader){

        return res.status(401).json({
            message: "Access denied"
        });

    }

    const token = authHeader.split(' ')[1];

    try {

        const verified = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = verified;

        next();

    } catch(error){

        res.status(400).json({
            message: "Invalid token"
        });

    }

};