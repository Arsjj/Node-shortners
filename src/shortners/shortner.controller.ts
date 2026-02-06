import { NextFunction, Request, Response } from 'express';
import { getShortURL } from './shortner.service';
import { Error as MongooseError } from 'mongoose';
import ShortnerModel from './shotner.model';
import { transformError } from '../helpers/transform-error';
import BadRequestError from '../errors/bad-request-error';
import ForbiddenError from '../errors/forbidden-error';

export const createShortUrl = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const url = req.body.url;
  const ownerId = res.locals.user._id;

  try {
    const shortLink = await getShortURL(url);
    console.log('shortLink', {
      originalLink: url,
      shortLink,
      owner: ownerId,
    });

    const newShortUrl = await ShortnerModel.create({
      originalLink: url,
      shortLink,
      owner: ownerId,
    });

    res.status(201).send({
      id: newShortUrl._id,
      originalLink: newShortUrl.originalLink,
      shortLink: newShortUrl.shortLink,
    });
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      const errors = transformError(error);

      return next(new BadRequestError(errors[0].message));
    }
    next(error);
  }
};

export const getUserShortUrls = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const ownerId = res.locals.user._id;

  try {
    const shortLinks = (await ShortnerModel.find({ owner: ownerId })) || [];

    res.send(shortLinks);
  } catch (error) {
    next(error);
  }
};

export const updateShortnerUrl = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const id = req.params.id;
  const url = req.body.url;
  const ownerId = res.locals.user._id;

  console.log('Updating short URL', { id, url, ownerId });

  try {
    const currentShortnerUrl = await ShortnerModel.findById(id).orFail();
    if (!currentShortnerUrl.checkOwner(ownerId)) {
      return next(
        new ForbiddenError('You are not allowed to update this short URL'),
      );
    }

    const shortLink = await getShortURL(url);

    await currentShortnerUrl.updateOne({
      originalLink: url,
      shortLink,
    });
    await currentShortnerUrl.save();
    res.send({ id, shortLink, originalLink: url });
  } catch (error) {
    if (error instanceof MongooseError.CastError) {
      return next(new BadRequestError('Invalid ID'));
    }
    if (error instanceof MongooseError.DocumentNotFoundError) {
      return next(new BadRequestError('Short URL not found'));
    }
    if (error instanceof MongooseError.ValidationError) {
      const errors = transformError(error);
      return next(new BadRequestError(errors[0].message));
    }
    next(error);
  }
};

export const deleteShortnerUrl = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const id = req.params.id;
  const ownerId = res.locals.user._id;

   try {
    const currentShortnerUrl = await ShortnerModel.findById(id).orFail();
    if (!currentShortnerUrl.checkOwner(ownerId)) {
      return next(
        new ForbiddenError('You are not allowed to update this short URL'),
      );
    }

    await ShortnerModel.findByIdAndDelete(id);
    res.send({id});

   
  } catch (error) {
    if (error instanceof MongooseError.CastError) {
      return next(new BadRequestError('Invalid ID'));
    }
    if (error instanceof MongooseError.DocumentNotFoundError) {
      return next(new BadRequestError('Short URL not found'));
    }
    next(error);
  }
};
