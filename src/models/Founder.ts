import mongoose, { Schema, InferSchemaType } from 'mongoose';

const founderSchema = new Schema(
    {
        name: { type: String, required: true, trim: true },
        role: { type: String, trim: true },
        company: { type: String, required: true, trim: true },
        domain: { type: String, trim: true, lowercase: true },
        city: { type: String, trim: true },
        website: { type: String, trim: true },
        linkedin: { type: String, trim: true },
        whyInteresting: { type: String },


        universities: [{ type: String, trim: true, lowercase: true }],
        companies: [{ type: String, trim: true, lowercase: true }],
        skills: [{ type: String, trim: true, lowercase: true }],
        interests: [{ type: String, trim: true, lowercase: true }],


        emailGuess: { type: String, trim: true, lowercase: true },
        emailStatus: {
            type: String,
            enum: ['unknown', 'unverified', 'mx_ok', 'smtp_ok', 'invalid', 'catch_all'],
            default: 'unknown',
        },
        sources: [{ type: String, trim: true }],
        emailCandidates: [{ type: String, trim: true, lowercase: true }],
        companyCity: { type: String, trim: true },
        email: { type: String, trim: true, lowercase: true },
        lastVerifiedAt: { type: String },
        
    },
    { timestamps: true }
);

export type IFounder = InferSchemaType<typeof founderSchema>;
export const Founder = mongoose.model('Founder', founderSchema);