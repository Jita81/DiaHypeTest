import mongoose, { Document, Schema } from 'mongoose';
import { DietaryRestriction, MeasurementSystem } from '../../shared/types';

/**
 * UserPreferences Model
 * Stores user-specific preferences and dietary restrictions
 */

export interface IUserPreferences extends Document {
  userId: mongoose.Types.ObjectId;
  dietaryRestrictions: DietaryRestriction[];
  measurementSystem: MeasurementSystem;
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    reminders: boolean;
  };
  updatedAt: Date;
}

const UserPreferencesSchema = new Schema<IUserPreferences>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      unique: true,
      index: true,
    },
    dietaryRestrictions: {
      type: [String],
      enum: [
        'vegetarian',
        'vegan',
        'gluten_free',
        'lactose_intolerant',
        'nut_allergy',
        'diabetic',
        'low_sodium',
        'halal',
        'kosher',
      ],
      default: [],
    },
    measurementSystem: {
      type: String,
      enum: ['metric', 'imperial'],
      default: 'metric',
    },
    language: {
      type: String,
      default: 'en',
      lowercase: true,
    },
    timezone: {
      type: String,
      default: 'UTC',
    },
    notifications: {
      email: {
        type: Boolean,
        default: true,
      },
      reminders: {
        type: Boolean,
        default: true,
      },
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

export const UserPreferencesModel = mongoose.model<IUserPreferences>(
  'UserPreferences',
  UserPreferencesSchema
);
