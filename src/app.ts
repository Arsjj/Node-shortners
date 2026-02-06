import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import userRouter from './users/user.router';
import shortnerRouter from './shortners/shortner.router';
import { errorHandler } from './middlewares/error-handler';
import authMiddleware from './middlewares/auth';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';

const app = express();
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: false,
  xPoweredBy: false,

}));
app.use(cors({
  origin: "http://localhost:3001",
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
}));

app.options("*", cors({
  origin: "http://localhost:3001",
  credentials: true,
})); 
app.use(express.json());
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser());

const { PORT, MONGO_URL } = process.env;

app.use(errorHandler);
app.use(userRouter)
app.use(authMiddleware);
app.use(shortnerRouter);

const run = async () => {
  try {
    await mongoose.connect(MONGO_URL!);
    console.log('MongoDB connected');

    console.log('Mongo URI:', process.env.MONGO_URL);
    console.log('DB name:', mongoose.connection.name);

    app.listen(PORT, () => {
      console.log('Started on', PORT);
    });
  } catch (error) {
    console.error(error);
  }
};

run();
