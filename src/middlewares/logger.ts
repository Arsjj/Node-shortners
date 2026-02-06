import expressWinston from 'express-winston';
import winston from 'winston';
import 'winston-daily-rotate-file';

export const requestLogger = expressWinston.logger({
  transports: [
    // new winston.transports.Console({
    //   format: winston.format.simple(),
    // }),
    // new winston.transports.File({ filename: 'logs/requests.log' }),
    new winston.transports.DailyRotateFile({
      filename: 'logs/requests-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14',
    }),
  ],
  format: winston.format.json(),
});

export const errorLogger = expressWinston.errorLogger({
  transports: [
    // new winston.transports.File({ filename: 'logs/errors.log' })
    new winston.transports.DailyRotateFile({
      filename: 'logs/errors-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
    }),
  ],
});
