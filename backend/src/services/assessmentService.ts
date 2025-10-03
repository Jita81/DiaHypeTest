/**
 * Assessment Service
 * Calculates risk scores and generates recommendations based on questionnaire responses
 */

import { 
  QuestionnaireSubmission, 
  AssessmentResult, 
  RiskLevel, 
  CategoryScore,
  Recommendation,
  QuestionCategory 
} from '../types/questionnaire';
import { QUESTIONNAIRE_QUESTIONS } from '../config/questions';
import { v4 as uuidv4 } from 'uuid';

export class AssessmentService {
  /**
   * Calculate risk assessment from questionnaire responses
   */
  public calculateAssessment(submission: QuestionnaireSubmission): AssessmentResult {
    const categoryScores = this.calculateCategoryScores(submission);
    const overallScore = this.calculateOverallScore(categoryScores);
    const riskLevel = this.determineRiskLevel(overallScore);
    const recommendations = this.generateRecommendations(categoryScores, submission);

    return {
      id: uuidv4(),
      overallScore,
      riskLevel,
      categoryScores,
      recommendations,
      submittedAt: submission.submittedAt || new Date()
    };
  }

  /**
   * Calculate scores for each category
   */
  private calculateCategoryScores(submission: QuestionnaireSubmission): CategoryScore[] {
    const categories: QuestionCategory[] = ['dietary_habits', 'food_frequency', 'lifestyle', 'medical_history'];
    
    return categories.map(category => {
      const categoryQuestions = QUESTIONNAIRE_QUESTIONS.filter(q => q.category === category);
      const categoryResponses = submission.responses.filter(r => 
        categoryQuestions.some(q => q.id === r.questionId)
      );

      let score = 0;
      let maxScore = 0;

      categoryResponses.forEach(response => {
        const question = categoryQuestions.find(q => q.id === response.questionId);
        if (question && question.options) {
          const selectedOption = question.options.find(opt => opt.value === response.answer);
          if (selectedOption) {
            score += selectedOption.riskScore;
          }
          // Max score is the highest risk option
          const maxRiskOption = question.options.reduce((max, opt) => 
            opt.riskScore > max.riskScore ? opt : max
          );
          maxScore += maxRiskOption.riskScore;
        }
      });

      const categoryRiskLevel = this.determineCategoryRiskLevel(score, maxScore);

      return {
        category,
        score,
        maxScore,
        riskLevel: categoryRiskLevel
      };
    });
  }

  /**
   * Calculate overall risk score (percentage)
   */
  private calculateOverallScore(categoryScores: CategoryScore[]): number {
    const totalScore = categoryScores.reduce((sum, cs) => sum + cs.score, 0);
    const totalMaxScore = categoryScores.reduce((sum, cs) => sum + cs.maxScore, 0);
    
    return totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;
  }

  /**
   * Determine overall risk level based on score percentage
   */
  private determineRiskLevel(scorePercentage: number): RiskLevel {
    if (scorePercentage >= 75) return 'very_high';
    if (scorePercentage >= 50) return 'high';
    if (scorePercentage >= 25) return 'moderate';
    return 'low';
  }

  /**
   * Determine category-specific risk level
   */
  private determineCategoryRiskLevel(score: number, maxScore: number): RiskLevel {
    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    return this.determineRiskLevel(percentage);
  }

  /**
   * Generate personalized recommendations based on assessment
   */
  private generateRecommendations(
    categoryScores: CategoryScore[], 
    submission: QuestionnaireSubmission
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    categoryScores.forEach(categoryScore => {
      if (categoryScore.riskLevel === 'low') return;

      const rec = this.getRecommendationForCategory(
        categoryScore.category, 
        categoryScore.riskLevel,
        submission
      );
      
      if (rec) {
        recommendations.push(rec);
      }
    });

    // Sort by priority and risk level
    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  /**
   * Get specific recommendations for a category
   */
  private getRecommendationForCategory(
    category: QuestionCategory,
    riskLevel: RiskLevel,
    submission: QuestionnaireSubmission
  ): Recommendation | null {
    const priority = riskLevel === 'very_high' || riskLevel === 'high' ? 'high' : 
                     riskLevel === 'moderate' ? 'medium' : 'low';

    switch (category) {
      case 'dietary_habits':
        return {
          category,
          priority,
          title: 'Improve Dietary Habits',
          description: 'Your current dietary habits may increase your risk for diabetes and hypertension.',
          actionItems: [
            'Increase daily intake of fruits and vegetables to at least 5 servings',
            'Reduce consumption of sugary drinks and replace with water or unsweetened beverages',
            'Limit salt intake by avoiding adding salt at the table and choosing low-sodium options',
            'Cook more meals at home using fresh ingredients',
            'Choose healthy cooking oils like olive oil or avocado oil'
          ]
        };

      case 'food_frequency':
        return {
          category,
          priority,
          title: 'Modify Food Choices',
          description: 'Certain foods in your diet may be contributing to increased health risks.',
          actionItems: [
            'Replace processed meats with lean proteins like chicken, fish, or plant-based options',
            'Switch to whole grain products instead of refined grains',
            'Reduce consumption of fried foods; opt for baked, grilled, or steamed alternatives',
            'Include fatty fish (salmon, mackerel) 2-3 times per week for omega-3 fatty acids',
            'Limit desserts and sweets to special occasions'
          ]
        };

      case 'lifestyle':
        return {
          category,
          priority,
          title: 'Enhance Lifestyle Factors',
          description: 'Your lifestyle habits play a crucial role in preventing chronic diseases.',
          actionItems: [
            'Aim for at least 150 minutes of moderate physical activity per week',
            'Establish a consistent sleep schedule with 7-8 hours per night',
            'Practice stress-reduction techniques such as meditation, yoga, or deep breathing',
            'If you smoke, seek support to quit tobacco use',
            'Limit alcohol consumption to moderate levels or less'
          ]
        };

      case 'medical_history':
        return {
          category,
          priority: 'high', // Medical history always high priority
          title: 'Monitor Medical Risk Factors',
          description: 'Your medical history indicates increased risk that requires attention.',
          actionItems: [
            'Schedule regular check-ups with your healthcare provider',
            'Monitor blood pressure and blood sugar levels as recommended',
            'Discuss family history with your doctor for personalized prevention strategies',
            'Consider nutritional counseling with a registered dietitian',
            'If overweight, work towards gradual, sustainable weight loss (5-10% of body weight)',
            'Follow prescribed medications and treatment plans consistently'
          ]
        };

      default:
        return null;
    }
  }
}

export const assessmentService = new AssessmentService();
