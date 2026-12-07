import mongoose, { Schema, InferSchemaType } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },

    // نفس أسماء الحقول هتتكرر في Founder عشان المطابقة
    universities: [{ type: String, trim: true, lowercase: true }],
    companies: [{ type: String, trim: true, lowercase: true }],
    skills: [{ type: String, trim: true, lowercase: true }],
    interests: [{ type: String, trim: true, lowercase: true }],

    rawText: { type: String },
    source: { type: String, enum: ['cv', 'form'], default: 'form' },
  },
  { timestamps: true }
);

export type IUser = InferSchemaType<typeof userSchema>;
export const User = mongoose.model('User', userSchema);