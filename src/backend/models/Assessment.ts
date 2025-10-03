import mongoose, { Document, Schema } from 'mongoose';
import {
  AssessmentResult,
  CategoryScore,
  RiskFactor,
  Recommendation,
  RiskLevel,
  QuestionCategory,
} from '../../shared/types';

/**
 * Assessment Model
 * Stores calculated risk assessments and recommendations
 */

export interface IAssessment extends Document {
  userId: mongoose.Types.ObjectId;
  questionnaireId: mongoose.Types.ObjectId;
  overallScore: number;
  maxScore: number;
  riskLevel: RiskLevel;
  categoryScores: CategoryScore[];
  riskFactors: RiskFactor[];
  recommendations: Recommendation[];
  completedAt: Date;
  version: string;
  metadata: {
    calculationTime: number; // milliseconds
    algorithmsUsed: string[];
  };
}

const CategoryScoreSchema = new Schema(
  {
    category: {
      type: String,
      required: true,
      enum: [
        'proteins',
        'carbohydrates',
        'fats',
        'vegetables',
        'fruits',
        'dairy',
        'hydration',
        'eating_patterns',
      ],
    },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    percentage: { type: Number, required: true },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'very_high'],
      required: true,
    },
  },
  { _id: false }
);

const RiskFactorSchema = new Schema(
  {
    category: {
      type: String,
      required: true,
      enum: [
        'proteins',
        'carbohydrates',
        'fats',
        'vegetables',
        'fruits',
        'dairy',
        'hydration',
        'eating_patterns',
      ],
    },
    level: {
      type: String,
      enum: ['low', 'medium', 'high', 'very_high'],
      required: true,
    },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    details: { type: String, required: true },
    concerns: [{ type: String }],
  },
  { _id: false }
);

const RecommendationSchema = new Schema(
  {
    id: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        'proteins',
        'carbohydrates',
        'fats',
        'vegetables',
        'fruits',
        'dairy',
        'hydration',
        'eating_patterns',
      ],
    },
    priority: {
      type: String,
      enum: ['high', 'medium', 'low'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    actionItems: [{ type: String }],
    resources: [{ type: String }],
  },
  { _id: false }
);

const AssessmentSchema = new Schema<IAssessment>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    questionnaireId: {
      type: Schema.Types.ObjectId,
      ref: 'Questionnaire',
      required: [true, 'Questionnaire ID is required'],
      index: true,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
    },
    maxScore: {
      type: Number,
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'very_high'],
      required: true,
    },
    categoryScores: [CategoryScoreSchema],
    riskFactors: [RiskFactorSchema],
    recommendations: [RecommendationSchema],
    completedAt: {
      type: Date,
      default: Date.now,
    },
    version: {
      type: String,
      required: true,
      default: '1.0.0',
    },
    metadata: {
      calculationTime: { type: Number },
      algorithmsUsed: [{ type: String }],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes for performance
AssessmentSchema.index({ userId: 1, completedAt: -1 });
AssessmentSchema.index({ riskLevel: 1 });
AssessmentSchema.index({ createdAt: -1 });

// Compound index for user-specific queries
AssessmentSchema.index({ userId: 1, questionnaireId: 1 }, { unique: true });

export const AssessmentModel = mongoose.model<IAssessment>(
  'Assessment',
  AssessmentSchema
);
