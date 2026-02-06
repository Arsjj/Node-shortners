import { model, Schema } from 'mongoose';

interface Shortner {
  originalLink: string;
  shortLink: string;
  owner: Schema.Types.ObjectId;
  checkOwner: (userId: string) => boolean;
  createdAt: Date;
  updatedAt: Date;
}

const shortnerSchema = new Schema(
  {
    originalLink: {
      type: String,
      required: [true, 'Original link is required'],
    },
    shortLink: { type: String, required: [true, 'Short link is required'] },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },
  },
  { timestamps: true, versionKey: false },
);

shortnerSchema.methods.checkOwner = function (userId: string) {
  return this.owner.toString() === userId
}

const ShortnerModel = model<Shortner>('Shortner', shortnerSchema);

export default ShortnerModel;
