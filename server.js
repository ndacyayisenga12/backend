const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());

const userRoutes = require('./routes/userRoutes');

app.use('/api', userRoutes);

const PORT = process.env.PORT;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});