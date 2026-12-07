import mongoose, { Schema, InferSchemaType } from 'mongoose';

const emailSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    founderId: { type: Schema.Types.ObjectId, ref: 'Founder', required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    reasons: [{ type: String }],
    status: {
      type: String,
      enum: ['draft', 'sent', 'replied', 'no_response'],
      default: 'draft',
    },
    sentAt: { type: Date },
  },
  { timestamps: true }
);

export type IEmail = InferSchemaType<typeof emailSchema>;
export const Email = mongoose.model('Email', emailSchema);