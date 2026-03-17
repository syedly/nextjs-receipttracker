/**
 * lib/models/User.ts
 * Safe Mongoose model — guards against undefined mongoose.models
 * which happens in Next.js when the module is loaded before Mongoose connects.
 */

import mongoose, { Document, Schema, Model } from "mongoose";

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name:         { type: String, required: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

// Safe model registration: works whether or not mongoose has been initialized yet
function getUserModel(): Model<IUser> {
  // mongoose.models may be undefined before first connect in some Next.js contexts
  if (mongoose.models && mongoose.models.User) {
    return mongoose.models.User as Model<IUser>;
  }
  return mongoose.model<IUser>("User", UserSchema);
}

export const User = getUserModel();
