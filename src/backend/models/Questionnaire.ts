import mongoose, { Document, Schema } from 'mongoose';
import { QuestionnaireResponse, QuestionCategory } from '../../shared/types';

/**
 * Questionnaire Model
 * Stores user questionnaire responses and progress
 */

export interface IQuestionnaire extends Document {
  userId: mongoose.Types.ObjectId;
  responses: Map<string, QuestionnaireResponse>;
  currentStep: number;
  totalSteps: number;
  progress: number;
  status: 'not_started' | 'in_progress' | 'completed' | 'submitted';
  isComplete: boolean;
  startedAt: Date;
  completedAt?: Date;
  lastSaved: Date;
  version: string;
  metadata: {
    deviceType?: string;
    userAgent?: string;
    ipAddress?: string;
  };
}

const QuestionnaireResponseSchema = new Schema(
  {
    questionId: { type: String, required: true },
    value: { type: Schema.Types.Mixed, required: true },
    answeredAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const QuestionnaireSchema = new Schema<IQuestionnaire>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    responses: {
      type: Map,
      of: QuestionnaireResponseSchema,
      default: new Map(),
    },
    currentStep: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalSteps: {
      type: Number,
      required: true,
      default: 8,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed', 'submitted'],
      default: 'not_started',
    },
    isComplete: {
      type: Boolean,
      default: false,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
    lastSaved: {
      type: Date,
      default: Date.now,
    },
    version: {
      type: String,
      default: '1.0.0',
    },
    metadata: {
      deviceType: String,
      userAgent: String,
      ipAddress: String,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        
        // Convert Map to Object for JSON serialization
        if (ret.responses instanceof Map) {
          ret.responses = Object.fromEntries(ret.responses);
        }
        
        return ret;
      },
    },
  }
);

// Indexes for performance
QuestionnaireSchema.index({ userId: 1, createdAt: -1 });
QuestionnaireSchema.index({ status: 1 });
QuestionnaireSchema.index({ completedAt: -1 });

// Update lastSaved timestamp on save
QuestionnaireSchema.pre('save', function (next) {
  this.lastSaved = new Date();
  next();
});

// Virtual for response count
QuestionnaireSchema.virtual('responseCount').get(function () {
  return this.responses.size;
});

export const QuestionnaireModel = mongoose.model<IQuestionnaire>(
  'Questionnaire',
  QuestionnaireSchema
);
