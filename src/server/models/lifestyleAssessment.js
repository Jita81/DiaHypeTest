import { z } from 'zod';

// Diet assessment schema
export const DietSchema = z.object({
  meals: z.number().min(0).max(10).optional(),
  waterIntake: z.number().min(0).max(20), // liters
  fruits: z.number().min(0).max(20), // servings
  vegetables: z.number().min(0).max(20), // servings
  proteins: z.number().min(0).max(20), // servings
  grains: z.number().min(0).max(20), // servings
  dairy: z.number().min(0).max(20), // servings
  sugaryDrinks: z.number().min(0).max(20), // servings
  fastFood: z.number().min(0).max(20), // servings
  calories: z.number().min(0).max(10000).optional(),
  notes: z.string().max(500).optional(),
});

// Activity assessment schema
export const ActivitySchema = z.object({
  steps: z.number().min(0).max(100000).optional(),
  exerciseDuration: z.number().min(0).max(1440), // minutes per day
  exerciseType: z.enum(['cardio', 'strength', 'flexibility', 'sports', 'mixed', 'none']).optional(),
  intensity: z.enum(['low', 'moderate', 'high']).optional(),
  sedentaryTime: z.number().min(0).max(1440).optional(), // minutes per day
  activeMinutes: z.number().min(0).max(1440).optional(),
  notes: z.string().max(500).optional(),
});

// Sleep assessment schema
export const SleepSchema = z.object({
  duration: z.number().min(0).max(24), // hours
  quality: z.enum(['poor', 'fair', 'good', 'excellent']),
  bedtime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(), // HH:MM format
  wakeTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(), // HH:MM format
  interruptions: z.number().min(0).max(20).optional(),
  napDuration: z.number().min(0).max(240).optional(), // minutes
  notes: z.string().max(500).optional(),
});

// Full lifestyle assessment schema
export const LifestyleAssessmentSchema = z.object({
  userId: z.string().uuid().optional(),
  date: z.string().datetime(),
  diet: DietSchema,
  activity: ActivitySchema,
  sleep: SleepSchema,
});

// Validate lifestyle assessment data
export const validateLifestyleAssessment = (data) => {
  try {
    return {
      success: true,
      data: LifestyleAssessmentSchema.parse(data),
    };
  } catch (error) {
    return {
      success: false,
      errors: error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message,
      })),
    };
  }
};

// Calculate lifestyle score (0-100)
export const calculateLifestyleScore = (assessment) => {
  const { diet, activity, sleep } = assessment;

  // Diet score (0-100)
  let dietScore = 0;
  dietScore += Math.min((diet.waterIntake / 2) * 10, 15); // 15 points for 2L+ water
  dietScore += Math.min((diet.fruits / 3) * 10, 15); // 15 points for 3+ fruits
  dietScore += Math.min((diet.vegetables / 4) * 10, 15); // 15 points for 4+ vegetables
  dietScore += Math.min((diet.proteins / 2) * 10, 10); // 10 points for 2+ proteins
  dietScore -= Math.min(diet.sugaryDrinks * 5, 15); // -5 per sugary drink (max -15)
  dietScore -= Math.min(diet.fastFood * 5, 10); // -5 per fast food (max -10)
  dietScore = Math.max(0, Math.min(100, dietScore + 40)); // normalize to 0-100

  // Activity score (0-100)
  let activityScore = 0;
  if (activity.steps) {
    activityScore += Math.min((activity.steps / 10000) * 30, 30); // 30 points for 10k+ steps
  }
  activityScore += Math.min((activity.exerciseDuration / 30) * 30, 30); // 30 points for 30+ min exercise
  if (activity.intensity === 'high') activityScore += 20;
  else if (activity.intensity === 'moderate') activityScore += 10;
  if (activity.sedentaryTime) {
    activityScore -= Math.min((activity.sedentaryTime / 480) * 20, 20); // -20 for 8+ hours sedentary
  }
  activityScore = Math.max(0, Math.min(100, activityScore + 20)); // normalize to 0-100

  // Sleep score (0-100)
  let sleepScore = 0;
  const optimalSleep = 8;
  const sleepDiff = Math.abs(sleep.duration - optimalSleep);
  sleepScore += Math.max(0, 40 - sleepDiff * 10); // 40 points for optimal duration
  
  switch (sleep.quality) {
    case 'excellent': sleepScore += 40; break;
    case 'good': sleepScore += 30; break;
    case 'fair': sleepScore += 15; break;
    case 'poor': sleepScore += 0; break;
  }
  
  if (sleep.interruptions) {
    sleepScore -= Math.min(sleep.interruptions * 5, 20); // -5 per interruption (max -20)
  }
  sleepScore = Math.max(0, Math.min(100, sleepScore + 20)); // normalize to 0-100

  // Overall score (weighted average)
  const overallScore = Math.round(
    (dietScore * 0.35) + (activityScore * 0.35) + (sleepScore * 0.30)
  );

  return {
    overall: overallScore,
    diet: Math.round(dietScore),
    activity: Math.round(activityScore),
    sleep: Math.round(sleepScore),
  };
};

// Generate recommendations based on assessment
export const generateRecommendations = (assessment, scores) => {
  const recommendations = {
    diet: [],
    activity: [],
    sleep: [],
  };

  // Diet recommendations
  if (assessment.diet.waterIntake < 2) {
    recommendations.diet.push('Increase water intake to at least 2 liters per day');
  }
  if (assessment.diet.fruits < 2) {
    recommendations.diet.push('Aim for at least 2-3 servings of fruits daily');
  }
  if (assessment.diet.vegetables < 3) {
    recommendations.diet.push('Include 3-5 servings of vegetables in your daily diet');
  }
  if (assessment.diet.sugaryDrinks > 1) {
    recommendations.diet.push('Reduce sugary drink consumption');
  }
  if (assessment.diet.fastFood > 0) {
    recommendations.diet.push('Limit fast food intake and opt for home-cooked meals');
  }

  // Activity recommendations
  if (assessment.activity.steps && assessment.activity.steps < 7000) {
    recommendations.activity.push('Try to reach 10,000 steps per day for optimal health');
  }
  if (assessment.activity.exerciseDuration < 30) {
    recommendations.activity.push('Aim for at least 30 minutes of exercise daily');
  }
  if (assessment.activity.sedentaryTime && assessment.activity.sedentaryTime > 360) {
    recommendations.activity.push('Take regular breaks to reduce sedentary time');
  }
  if (!assessment.activity.intensity || assessment.activity.intensity === 'low') {
    recommendations.activity.push('Try to include moderate to high-intensity activities');
  }

  // Sleep recommendations
  if (assessment.sleep.duration < 7) {
    recommendations.sleep.push('Aim for 7-9 hours of sleep per night');
  }
  if (assessment.sleep.duration > 9) {
    recommendations.sleep.push('Consider reducing sleep duration to 7-9 hours for optimal health');
  }
  if (assessment.sleep.quality === 'poor' || assessment.sleep.quality === 'fair') {
    recommendations.sleep.push('Focus on improving sleep quality through better sleep hygiene');
  }
  if (assessment.sleep.interruptions && assessment.sleep.interruptions > 2) {
    recommendations.sleep.push('Try to minimize sleep interruptions for better rest');
  }

  return recommendations;
};

export default {
  validateLifestyleAssessment,
  calculateLifestyleScore,
  generateRecommendations,
};
