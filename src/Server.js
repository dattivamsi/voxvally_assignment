const express = require('express');
require('dotenv').config();

const {connectDB} = require('./config/db');

const app = express();

const PORT = process.env.PORT ;

app.use(express.json());


app.get('/', (req, res) => {
  res.send('API is running');
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/employeeRoutes'));
app.use('/api/designation', require('./routes/designationRoute'));




app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  connectDB();
});