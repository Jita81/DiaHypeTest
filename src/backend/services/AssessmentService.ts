import {
  QuestionnaireResponse,
  CategoryScore,
  RiskFactor,
  Recommendation,
  RiskLevel,
  QuestionCategory,
  RISK_LEVEL_THRESHOLDS,
  FREQUENCY_VALUES,
  PORTION_SIZE_MULTIPLIERS,
  PortionSize,
  FrequencyOption,
} from '../../shared/types';
import { QUESTIONS, QUESTIONS_BY_CATEGORY } from '../config/questions';

/**
 * AssessmentService
 * Calculates risk scores and generates personalized recommendations
 */

export class AssessmentService {
  private readonly VERSION = '1.0.0';

  /**
   * Calculate overall assessment from questionnaire responses
   */
  async calculateAssessment(
    responses: Record<string, QuestionnaireResponse>
  ): Promise<{
    overallScore: number;
    maxScore: number;
    riskLevel: RiskLevel;
    categoryScores: CategoryScore[];
    riskFactors: RiskFactor[];
    recommendations: Recommendation[];
  }> {
    const startTime = Date.now();

    // Calculate scores for each category
    const categoryScores = this.calculateCategoryScores(responses);

    // Calculate overall score
    const overallScore = categoryScores.reduce((sum, cat) => sum + cat.score, 0);
    const maxScore = categoryScores.reduce((sum, cat) => sum + cat.maxScore, 0);

    // Determine overall risk level
    const overallPercentage = (overallScore / maxScore) * 100;
    const riskLevel = this.determineRiskLevel(overallPercentage);

    // Identify risk factors
    const riskFactors = this.identifyRiskFactors(categoryScores, responses);

    // Generate recommendations
    const recommendations = this.generateRecommendations(riskFactors, categoryScores);

    const calculationTime = Date.now() - startTime;

    console.log(
      `Assessment calculated in ${calculationTime}ms: Overall ${overallPercentage.toFixed(1)}% (${riskLevel})`
    );

    return {
      overallScore,
      maxScore,
      riskLevel,
      categoryScores,
      riskFactors,
      recommendations,
    };
  }

  /**
   * Calculate scores for each category
   */
  private calculateCategoryScores(
    responses: Record<string, QuestionnaireResponse>
  ): CategoryScore[] {
    const categories = Object.keys(QUESTIONS_BY_CATEGORY) as QuestionCategory[];
    
    return categories.map((category) => {
      const questions = QUESTIONS_BY_CATEGORY[category];
      let categoryScore = 0;
      let maxCategoryScore = 0;

      questions.forEach((question) => {
        const response = responses[question.id];
        if (!response) return;

        const { score, maxScore } = this.calculateQuestionScore(
          question.id,
          response.value,
          question.weight
        );

        categoryScore += score;
        maxCategoryScore += maxScore;
      });

      const percentage = maxCategoryScore > 0 ? (categoryScore / maxCategoryScore) * 100 : 0;
      const riskLevel = this.determineRiskLevel(percentage);

      return {
        category,
        score: categoryScore,
        maxScore: maxCategoryScore,
        percentage: Math.round(percentage * 10) / 10,
        riskLevel,
      };
    });
  }

  /**
   * Calculate score for individual question
   */
  private calculateQuestionScore(
    questionId: string,
    value: any,
    weight: number
  ): { score: number; maxScore: number } {
    const maxScore = 10 * weight;
    let score = 0;

    // Different scoring logic based on question type
    if (questionId.includes('frequency')) {
      score = this.scoreFrequencyQuestion(questionId, value as FrequencyOption, weight);
    } else if (questionId.includes('portion')) {
      score = this.scorePortionQuestion(value as PortionSize, weight);
    } else if (questionId.includes('servings') || questionId.includes('daily')) {
      score = this.scoreNumericQuestion(questionId, value as number, weight);
    } else if (typeof value === 'boolean') {
      score = this.scoreBooleanQuestion(questionId, value, weight);
    } else if (Array.isArray(value)) {
      score = this.scoreMultipleChoiceQuestion(questionId, value, weight);
    }

    return {
      score: Math.max(0, Math.min(score, maxScore)),
      maxScore,
    };
  }

  /**
   * Score frequency-based questions
   */
  private scoreFrequencyQuestion(
    questionId: string,
    frequency: FrequencyOption,
    weight: number
  ): number {
    const frequencyValue = FREQUENCY_VALUES[frequency] || 0;
    const maxScore = 10 * weight;

    // For unhealthy foods, higher frequency = higher risk score
    const unhealthyPatterns = [
      'red_meat',
      'processed_meat',
      'refined_grains',
      'sugary',
      'fried',
      'fast_food',
      'late_night',
      'butter_margarine',
    ];

    // For healthy foods, higher frequency = lower risk score
    const healthyPatterns = [
      'fish',
      'legumes',
      'whole_grains',
      'healthy_fats',
      'breakfast',
      'home_cooked',
    ];

    const isUnhealthy = unhealthyPatterns.some((pattern) => questionId.includes(pattern));
    const isHealthy = healthyPatterns.some((pattern) => questionId.includes(pattern));

    if (isUnhealthy) {
      // Higher frequency of unhealthy = higher score (worse)
      return (frequencyValue / 10) * maxScore;
    } else if (isHealthy) {
      // Higher frequency of healthy = lower score (better)
      return maxScore - (frequencyValue / 10) * maxScore;
    }

    // Default scoring
    return (frequencyValue / 10) * maxScore;
  }

  /**
   * Score portion-based questions
   */
  private scorePortionQuestion(portion: PortionSize, weight: number): number {
    const multiplier = PORTION_SIZE_MULTIPLIERS[portion] || 1.0;
    const maxScore = 10 * weight;
    
    // Larger portions of unhealthy foods = higher risk
    return multiplier * maxScore;
  }

  /**
   * Score numeric questions (servings, glasses, etc.)
   */
  private scoreNumericQuestion(questionId: string, value: number, weight: number): number {
    const maxScore = 10 * weight;

    // Vegetables and fruits - more is better
    if (questionId.includes('vegetables_daily_servings')) {
      const recommended = 5;
      if (value >= recommended) return 0; // Excellent
      return ((recommended - value) / recommended) * maxScore;
    }

    if (questionId.includes('fruits_daily_servings')) {
      const recommended = 3;
      if (value >= recommended) return 0; // Excellent
      return ((recommended - value) / recommended) * maxScore;
    }

    // Water - aim for 8 glasses
    if (questionId.includes('hydration_water_daily')) {
      const recommended = 8;
      const deviation = Math.abs(value - recommended);
      return (deviation / recommended) * maxScore;
    }

    // Caffeine - moderate is okay
    if (questionId.includes('hydration_caffeinated')) {
      const safe = 3;
      if (value <= safe) return 0;
      return ((value - safe) / safe) * maxScore;
    }

    return 0;
  }

  /**
   * Score boolean questions
   */
  private scoreBooleanQuestion(questionId: string, value: boolean, weight: number): number {
    const maxScore = 10 * weight;

    // Questions where true is bad
    const trueIsBad = ['eating_mindful']; // eating while distracted

    // Questions where false is bad
    const falseIsBad = ['fruits_variety', 'eating_portion_control'];

    if (trueIsBad.some((pattern) => questionId.includes(pattern))) {
      return value ? maxScore : 0;
    }

    if (falseIsBad.some((pattern) => questionId.includes(pattern))) {
      return value ? 0 : maxScore;
    }

    return 0;
  }

  /**
   * Score multiple choice questions
   */
  private scoreMultipleChoiceQuestion(
    questionId: string,
    values: string[],
    weight: number
  ): number {
    const maxScore = 10 * weight;

    // Vegetable variety - more variety is better
    if (questionId.includes('vegetables_variety')) {
      const varietyScore = Math.max(0, 6 - values.length);
      return (varietyScore / 6) * maxScore;
    }

    // Dairy type - prefer low-fat options
    if (questionId.includes('dairy_type')) {
      const unhealthy = ['Whole milk', 'Ice cream', 'Cheese'];
      const unhealthyCount = values.filter((v) => unhealthy.includes(v)).length;
      return (unhealthyCount / values.length) * maxScore;
    }

    return 0;
  }

  /**
   * Determine risk level from percentage score
   */
  private determineRiskLevel(percentage: number): RiskLevel {
    if (percentage < RISK_LEVEL_THRESHOLDS.low) return 'low';
    if (percentage < RISK_LEVEL_THRESHOLDS.medium) return 'medium';
    if (percentage < RISK_LEVEL_THRESHOLDS.high) return 'high';
    return 'very_high';
  }

  /**
   * Identify specific risk factors
   */
  private identifyRiskFactors(
    categoryScores: CategoryScore[],
    responses: Record<string, QuestionnaireResponse>
  ): RiskFactor[] {
    const riskFactors: RiskFactor[] = [];

    categoryScores.forEach((categoryScore) => {
      if (categoryScore.riskLevel === 'medium' || categoryScore.riskLevel === 'high' || categoryScore.riskLevel === 'very_high') {
        const concerns = this.identifyConcerns(categoryScore.category, responses);
        
        riskFactors.push({
          category: categoryScore.category,
          level: categoryScore.riskLevel,
          score: categoryScore.score,
          maxScore: categoryScore.maxScore,
          details: this.getRiskDetails(categoryScore.category, categoryScore.riskLevel),
          concerns,
        });
      }
    });

    return riskFactors.sort((a, b) => {
      const levelOrder = { very_high: 3, high: 2, medium: 1, low: 0 };
      return levelOrder[b.level] - levelOrder[a.level];
    });
  }

  /**
   * Identify specific concerns within a category
   */
  private identifyConcerns(
    category: QuestionCategory,
    responses: Record<string, QuestionnaireResponse>
  ): string[] {
    const concerns: string[] = [];
    const questions = QUESTIONS_BY_CATEGORY[category];

    questions.forEach((question) => {
      const response = responses[question.id];
      if (!response) return;

      const concern = this.evaluateConcern(question.id, response.value);
      if (concern) concerns.push(concern);
    });

    return concerns;
  }

  /**
   * Evaluate if a response indicates a concern
   */
  private evaluateConcern(questionId: string, value: any): string | null {
    // High processed meat consumption
    if (
      questionId === 'protein_processed_meat' &&
      ['5-6_per_week', 'daily', 'multiple_daily'].includes(value)
    ) {
      return 'High consumption of processed meats';
    }

    // Excessive sugary drinks
    if (
      questionId === 'carbs_sugary_drinks' &&
      ['daily', 'multiple_daily'].includes(value)
    ) {
      return 'Daily consumption of sugar-sweetened beverages';
    }

    // Frequent fried foods
    if (
      questionId === 'fats_fried_foods' &&
      ['3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'].includes(value)
    ) {
      return 'Frequent consumption of fried foods';
    }

    // Insufficient vegetables
    if (questionId === 'vegetables_daily_servings' && value < 3) {
      return 'Insufficient vegetable intake';
    }

    // Low water intake
    if (questionId === 'hydration_water_daily' && value < 6) {
      return 'Inadequate water consumption';
    }

    return null;
  }

  /**
   * Get risk details for a category
   */
  private getRiskDetails(category: QuestionCategory, level: RiskLevel): string {
    const details: Record<QuestionCategory, Record<RiskLevel, string>> = {
      proteins: {
        low: 'Your protein intake appears balanced.',
        medium: 'Consider reducing processed meat and increasing plant-based proteins.',
        high: 'High consumption of red and processed meats increases health risks.',
        very_high: 'Immediate changes needed in protein source selection.',
      },
      carbohydrates: {
        low: 'Your carbohydrate choices are generally healthy.',
        medium: 'Consider replacing some refined grains with whole grains.',
        high: 'High intake of refined carbs and sugars affects blood sugar control.',
        very_high: 'Excessive sugar and refined carbohydrate consumption detected.',
      },
      fats: {
        low: 'Your fat intake appears appropriate.',
        medium: 'Consider increasing healthy fats and reducing fried foods.',
        high: 'High consumption of unhealthy fats increases cardiovascular risk.',
        very_high: 'Urgent need to reduce fried and processed fatty foods.',
      },
      vegetables: {
        low: 'Excellent vegetable consumption!',
        medium: 'Increase vegetable intake to recommended levels.',
        high: 'Significantly low vegetable intake affects nutrient status.',
        very_high: 'Critical lack of vegetables in diet.',
      },
      fruits: {
        low: 'Good fruit consumption.',
        medium: 'Increase fruit intake for better nutrition.',
        high: 'Low fruit intake reduces essential vitamin and fiber intake.',
        very_high: 'Severely inadequate fruit consumption.',
      },
      dairy: {
        low: 'Dairy intake is appropriate.',
        medium: 'Consider choosing lower-fat dairy options.',
        high: 'High-fat dairy consumption may affect cholesterol levels.',
        very_high: 'Excessive dairy consumption detected.',
      },
      hydration: {
        low: 'Hydration levels are adequate.',
        medium: 'Increase water intake for optimal hydration.',
        high: 'Dehydration risk due to insufficient water intake.',
        very_high: 'Severe hydration concerns detected.',
      },
      eating_patterns: {
        low: 'Your eating patterns support good health.',
        medium: 'Some improvements needed in meal timing and mindfulness.',
        high: 'Eating patterns may negatively affect metabolism and digestion.',
        very_high: 'Significant concerns with eating habits and patterns.',
      },
    };

    return details[category][level];
  }

  /**
   * Generate personalized recommendations
   */
  private generateRecommendations(
    riskFactors: RiskFactor[],
    categoryScores: CategoryScore[]
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // Generate recommendations for each risk factor
    riskFactors.forEach((risk, index) => {
      const recommendation = this.getRecommendationForCategory(risk.category, risk.level);
      if (recommendation) {
        recommendations.push({
          id: `rec_${risk.category}_${index}`,
          ...recommendation,
        });
      }
    });

    // Add general wellness recommendations
    recommendations.push({
      id: 'rec_general_wellness',
      category: 'eating_patterns',
      priority: 'medium',
      title: 'Overall Wellness Strategy',
      description: 'Adopt a holistic approach to dietary health',
      actionItems: [
        'Plan meals in advance to make healthier choices',
        'Keep a food diary to track patterns',
        'Stay consistent with healthy habits',
        'Consult with a registered dietitian for personalized guidance',
      ],
      resources: [
        'MyPlate.gov dietary guidelines',
        'Academy of Nutrition and Dietetics',
      ],
    });

    return recommendations;
  }

  /**
   * Get specific recommendation for a category
   */
  private getRecommendationForCategory(
    category: QuestionCategory,
    level: RiskLevel
  ): Omit<Recommendation, 'id'> | null {
    const recommendations: Record<
      QuestionCategory,
      Omit<Recommendation, 'id'>
    > = {
      proteins: {
        category: 'proteins',
        priority: level === 'high' || level === 'very_high' ? 'high' : 'medium',
        title: 'Optimize Protein Sources',
        description: 'Choose lean, varied protein sources for better health',
        actionItems: [
          'Limit red meat to 1-2 times per week',
          'Avoid or eliminate processed meats',
          'Include fish 2-3 times per week',
          'Add plant-based proteins (beans, lentils, tofu)',
          'Choose lean poultry without skin',
        ],
        resources: [
          'American Heart Association protein guidelines',
          'Plant-based protein guide',
        ],
      },
      carbohydrates: {
        category: 'carbohydrates',
        priority: level === 'high' || level === 'very_high' ? 'high' : 'medium',
        title: 'Improve Carbohydrate Quality',
        description: 'Focus on complex carbs and reduce added sugars',
        actionItems: [
          'Replace white bread with 100% whole grain',
          'Choose brown rice over white rice',
          'Eliminate or reduce sugary beverages',
          'Limit sweets and desserts to special occasions',
          'Read labels for hidden sugars',
        ],
        resources: [
          'Whole grains guide',
          'Understanding food labels',
        ],
      },
      fats: {
        category: 'fats',
        priority: level === 'high' || level === 'very_high' ? 'high' : 'medium',
        title: 'Choose Healthier Fats',
        description: 'Replace unhealthy fats with heart-healthy options',
        actionItems: [
          'Reduce fried food consumption',
          'Use olive oil for cooking',
          'Include nuts and seeds daily',
          'Add avocado to meals',
          'Limit fast food to rare occasions',
        ],
        resources: [
          'Healthy fats guide',
          'Heart-healthy cooking methods',
        ],
      },
      vegetables: {
        category: 'vegetables',
        priority: 'high',
        title: 'Increase Vegetable Intake',
        description: 'Aim for 5+ servings of varied vegetables daily',
        actionItems: [
          'Fill half your plate with vegetables at each meal',
          'Try a new vegetable each week',
          'Keep pre-cut vegetables for easy snacking',
          'Add vegetables to every meal, including breakfast',
          'Experiment with different cooking methods',
        ],
        resources: [
          'Vegetable preparation guide',
          'Seasonal vegetable chart',
        ],
      },
      fruits: {
        category: 'fruits',
        priority: 'medium',
        title: 'Boost Fruit Consumption',
        description: 'Incorporate more whole fruits into your daily diet',
        actionItems: [
          'Eat 2-3 servings of whole fruit daily',
          'Choose a variety of colors',
          'Keep fresh fruit visible and accessible',
          'Add berries to breakfast',
          'Replace desserts with fruit',
        ],
        resources: [
          'Fruit serving sizes',
          'Benefits of different fruits',
        ],
      },
      dairy: {
        category: 'dairy',
        priority: 'low',
        title: 'Optimize Dairy Choices',
        description: 'Select appropriate dairy or alternatives',
        actionItems: [
          'Choose low-fat or non-fat dairy products',
          'Consider fortified plant-based alternatives',
          'Limit high-fat cheeses',
          'Watch portion sizes',
          'Include yogurt with active cultures',
        ],
        resources: [
          'Dairy alternatives guide',
          'Calcium sources beyond dairy',
        ],
      },
      hydration: {
        category: 'hydration',
        priority: level === 'high' || level === 'very_high' ? 'high' : 'medium',
        title: 'Improve Hydration',
        description: 'Maintain optimal fluid intake throughout the day',
        actionItems: [
          'Drink 8-10 glasses of water daily',
          'Carry a reusable water bottle',
          'Set reminders to drink water',
          'Limit caffeinated beverages to 2-3 per day',
          'Drink water before, during, and after exercise',
        ],
        resources: [
          'Hydration calculator',
          'Signs of dehydration',
        ],
      },
      eating_patterns: {
        category: 'eating_patterns',
        priority: 'medium',
        title: 'Establish Healthy Eating Patterns',
        description: 'Develop consistent, mindful eating habits',
        actionItems: [
          'Eat breakfast within an hour of waking',
          'Avoid eating 2-3 hours before bedtime',
          'Practice mindful eating without distractions',
          'Use smaller plates for portion control',
          'Cook at home more often',
        ],
        resources: [
          'Mindful eating guide',
          'Meal planning templates',
        ],
      },
    };

    return recommendations[category];
  }
}

export const assessmentService = new AssessmentService();
