import { NextFunction, Request, Response } from 'express';
import NotAuthorizedError from '../errors/not-authorized-error';
import jwt from 'jsonwebtoken';

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const {accessToken} = req.cookies;

  if (!accessToken) {
    return next(new NotAuthorizedError());
  }

  const tokenSecret = process.env.JWT_SECRET as string;

  try {
    const payload = jwt.verify(accessToken, tokenSecret) as { id: string };
    res.locals.user = payload;
    next();
  } catch(error) {
    console.log('JWT verification error:', error);
    
    next(new NotAuthorizedError());
  }
};

export default authMiddleware;
