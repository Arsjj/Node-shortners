import mongoose, { CallbackError, Schema } from 'mongoose';
import jwt from 'jsonwebtoken';
import NotAuthorizedError from '../errors/not-authorized-error';
import { compare, genSalt, hash } from 'bcryptjs';

interface IUser {
  password: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
  generateAccessToken: () => string;
}

interface IUserDoc extends Document, IUser {}

interface IUserModel extends mongoose.Model<IUserDoc> {
  findUserByCredentials: (
    email: string,
    password: string,
  ) => Promise<IUserDoc | never>;
}

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: [true, 'email must be unique'],
      lowercase: true,
      validate: {
        validator: function (v: string) {
          return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
        },
        message: (props: any) => `${props.value} is not a valid email!`,
      },
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters '],
      validate: {
        validator: function (v: string) {
          return /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/.test(v);
        },
        message: () =>
          `Password must be minimum six characters, at least one letter and one number`,
      },
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.password;
        return ret;
      },
    },
  },
);

userSchema.pre('save', async function (next) {
  try {
    if (this.isModified('password')) {
      const salt = await genSalt(10);
      this.password = await hash(this.password, salt);
    }
  } catch (err: unknown) {
  next(err as CallbackError);
}
  // Hash password before saving user
  next();
});

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
    },
    process.env.JWT_SECRET as string,
    {
      expiresIn: '1h',
    },
  );
  // Token generation logic can be added here
};

userSchema.statics.findUserByCredentials = async function (
  email: string,
  password: string,
) {
  const user = await this.findOne({ email })
    .select('+password')
    .orFail(new NotAuthorizedError('Invalid email or password'));

  const isCorrectPassword = await compare(password, user.password);

  if (isCorrectPassword) {
    return user;
  }
  throw new NotAuthorizedError('Invalid email or password');
};

export const UserModel = mongoose.model<IUser, IUserModel>('user', userSchema);
