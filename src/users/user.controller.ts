import { NextFunction, Request, Response } from 'express';
import { UserModel } from './user.model';
import { Error as MongooseError } from 'mongoose';
import { transformError } from '../helpers/transform-error';
import BadRequestError from '../errors/bad-request-error';
import Conflict from '../errors/conflict-error';

const ONE_HOUR = 3600000;

export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const user = req.body;
  console.log('user', user);

  try {
    const newUser = await UserModel.create(user);

    const token = newUser.generateAccessToken();

    res
      .status(201)
      .cookie('accessToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: ONE_HOUR,
      })
      .send({ id: newUser._id });
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      const errors = transformError(error);
      return next(new BadRequestError(errors[0].message));
    }

    if ((error as Error).message.startsWith('E11000')) {
      return next(new Conflict('Email already exists'));
    }
    next(error);
  }
};

export const loginUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { email, password } = req.body;

  try {
    const user = await UserModel.findUserByCredentials(email, password);
    const accessToken = user.generateAccessToken();
    res
      .status(200)
      .cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: ONE_HOUR,
      })
      .send({ id: 'ok' });
  } catch (error) {
    next(error);
  }
};

export const logoutUser = (req: Request, res: Response) => {
  res
    .clearCookie('accessToken', {
      httpOnly: true,
      //   secure: process.env.NODE_ENV === 'production',
    })
    .status(200)
    .send({ message: 'Logged out successfully' });
};
