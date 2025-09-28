import express from 'express';
import dotenv from 'dotenv';
import dbConnect from './app/config/dbconnect.js';
import userRoutes from './app/routes/userRoutes.js';
import verificationRoutes from './app/routes/verificationRoutes.js';

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
dotenv.config();
dbConnect();
app.use(express.json());

app.use('/api/verify/', verificationRoutes);
app.use('/api/user/', userRoutes);

app.listen(process.env.PORT ||5000, () => {
  console.log(`Server is running on http://localhost:${process.env.PORT}`);
});
