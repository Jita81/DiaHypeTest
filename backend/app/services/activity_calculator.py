"""
Service for calculating physical activity metrics and diabetes risk.

This module contains the core business logic for:
- Calculating MET-minutes from activity data
- Classifying activity levels
- Assessing diabetes risk based on physical activity
- Generating personalized recommendations

Based on:
- WHO Physical Activity Guidelines (2020)
- American Diabetes Association recommendations
- Research on exercise and diabetes prevention
"""

from app.models.activity import (
    PhysicalActivityInput,
    ActivityMetrics,
    DiabetesRiskAssessment,
    ActivityLevel,
    DiabetesRiskLevel,
)
from datetime import datetime
from typing import Tuple


class ActivityCalculator:
    """
    Calculator for physical activity metrics and diabetes risk assessment.
    
    MET (Metabolic Equivalent of Task) values used:
    - Vigorous activity: 8.0 METs
    - Moderate activity: 4.0 METs
    - Walking: 3.3 METs
    
    WHO Guidelines:
    - Adults should do at least 150-300 minutes of moderate-intensity activity
    - Or 75-150 minutes of vigorous-intensity activity per week
    - Or equivalent combination
    """
    
    # MET values for different activity intensities
    MET_VIGOROUS = 8.0
    MET_MODERATE = 4.0
    MET_WALKING = 3.3
    
    # WHO guideline thresholds (MET-minutes per week)
    WHO_MINIMUM_MET_MINUTES = 600  # Minimum recommended
    WHO_OPTIMAL_MET_MINUTES = 1200  # Optimal for health benefits
    WHO_HIGH_MET_MINUTES = 3000  # High activity level
    
    @staticmethod
    def calculate_metrics(activity_input: PhysicalActivityInput) -> ActivityMetrics:
        """
        Calculate physical activity metrics from input data.
        
        Args:
            activity_input: Physical activity questionnaire responses
            
        Returns:
            ActivityMetrics: Calculated metrics including MET-minutes and activity level
        """
        # Calculate total minutes per week for each activity type
        total_vigorous = activity_input.vigorous_days * activity_input.vigorous_minutes_per_day
        total_moderate = activity_input.moderate_days * activity_input.moderate_minutes_per_day
        total_walking = activity_input.walking_days * activity_input.walking_minutes_per_day
        
        # Calculate MET-minutes per week
        vigorous_met = total_vigorous * ActivityCalculator.MET_VIGOROUS
        moderate_met = total_moderate * ActivityCalculator.MET_MODERATE
        walking_met = total_walking * ActivityCalculator.MET_WALKING
        
        total_met_minutes = vigorous_met + moderate_met + walking_met
        total_active_minutes = total_vigorous + total_moderate + total_walking
        
        # Classify overall activity level
        activity_level = ActivityCalculator._classify_activity_level(total_met_minutes)
        
        return ActivityMetrics(
            total_vigorous_minutes_per_week=total_vigorous,
            total_moderate_minutes_per_week=total_moderate,
            total_walking_minutes_per_week=total_walking,
            total_active_minutes_per_week=total_active_minutes,
            vigorous_met_minutes=vigorous_met,
            moderate_met_minutes=moderate_met,
            walking_met_minutes=walking_met,
            total_met_minutes=total_met_minutes,
            sitting_hours_per_day=activity_input.sitting_hours_per_day,
            activity_level=activity_level,
        )
    
    @staticmethod
    def _classify_activity_level(total_met_minutes: float) -> ActivityLevel:
        """
        Classify overall activity level based on total MET-minutes per week.
        
        Args:
            total_met_minutes: Total MET-minutes per week
            
        Returns:
            ActivityLevel: LOW, MODERATE, or HIGH
        """
        if total_met_minutes < ActivityCalculator.WHO_MINIMUM_MET_MINUTES:
            return ActivityLevel.LOW
        elif total_met_minutes < ActivityCalculator.WHO_OPTIMAL_MET_MINUTES:
            return ActivityLevel.MODERATE
        else:
            return ActivityLevel.HIGH
    
    @staticmethod
    def assess_diabetes_risk(
        activity_input: PhysicalActivityInput,
        metrics: ActivityMetrics
    ) -> DiabetesRiskAssessment:
        """
        Assess diabetes risk based on physical activity and other factors.
        
        Risk calculation considers:
        - Physical activity level (primary factor)
        - Age
        - BMI (if provided)
        - Family history
        - Sedentary behavior
        
        Research shows:
        - Regular physical activity reduces T2D risk by 30-40%
        - Each 500 MET-min/week increment reduces risk by ~7%
        - Sedentary behavior increases risk independent of activity
        
        Args:
            activity_input: Original input data
            metrics: Calculated activity metrics
            
        Returns:
            DiabetesRiskAssessment: Comprehensive risk assessment
        """
        # Initialize base risk score (0-100, lower is better)
        risk_score = 50.0  # Baseline
        
        # Factor 1: Activity level (most significant)
        activity_risk_reduction = ActivityCalculator._calculate_activity_risk_reduction(
            metrics.total_met_minutes
        )
        risk_score -= activity_risk_reduction
        
        # Factor 2: Age
        age_risk, age_contribution = ActivityCalculator._calculate_age_risk(activity_input.age)
        risk_score += age_risk
        
        # Factor 3: BMI (if provided)
        bmi_risk = 0.0
        bmi_contribution = None
        if activity_input.bmi:
            bmi_risk, bmi_contribution = ActivityCalculator._calculate_bmi_risk(activity_input.bmi)
            risk_score += bmi_risk
        
        # Factor 4: Sedentary behavior
        sedentary_risk, sedentary_contribution = ActivityCalculator._calculate_sedentary_risk(
            activity_input.sitting_hours_per_day
        )
        risk_score += sedentary_risk
        
        # Factor 5: Family history
        family_risk = 15.0 if activity_input.family_history_diabetes else 0.0
        risk_score += family_risk
        
        # Ensure risk score is within bounds
        risk_score = max(0.0, min(100.0, risk_score))
        
        # Classify risk level
        risk_level = ActivityCalculator._classify_risk_level(risk_score)
        
        # Generate contributions text
        activity_contribution = ActivityCalculator._get_activity_contribution_text(
            metrics.activity_level,
            metrics.total_met_minutes
        )
        
        family_history_contribution = (
            "Family history increases risk - extra vigilance recommended"
            if activity_input.family_history_diabetes
            else "No family history reported"
        )
        
        # Calculate percentage risk reduction from physical activity
        # Based on research: baseline risk reduction of 30-40% with adequate activity
        risk_reduction_percentage = min(60.0, (activity_risk_reduction / 50.0) * 40.0)
        
        # Check if meets WHO guidelines
        meets_who_guidelines = metrics.total_met_minutes >= ActivityCalculator.WHO_MINIMUM_MET_MINUTES
        
        # Generate personalized recommendations
        recommendations = ActivityCalculator._generate_recommendations(
            metrics,
            activity_input,
            risk_level
        )
        
        return DiabetesRiskAssessment(
            risk_level=risk_level,
            risk_score=round(risk_score, 1),
            activity_level=metrics.activity_level,
            activity_contribution=activity_contribution,
            age_contribution=age_contribution,
            bmi_contribution=bmi_contribution,
            sedentary_contribution=sedentary_contribution,
            family_history_contribution=family_history_contribution,
            risk_reduction_percentage=round(risk_reduction_percentage, 1),
            recommendations=recommendations,
            meets_who_guidelines=meets_who_guidelines,
            timestamp=datetime.utcnow(),
        )
    
    @staticmethod
    def _calculate_activity_risk_reduction(total_met_minutes: float) -> float:
        """
        Calculate risk reduction based on physical activity.
        
        Research indicates:
        - Every 500 MET-min/week reduces diabetes risk by ~7%
        - Maximum benefit around 3000-4000 MET-min/week
        
        Args:
            total_met_minutes: Total MET-minutes per week
            
        Returns:
            float: Risk reduction score (higher = more reduction)
        """
        if total_met_minutes >= ActivityCalculator.WHO_HIGH_MET_MINUTES:
            return 30.0  # High activity: maximum risk reduction
        elif total_met_minutes >= ActivityCalculator.WHO_OPTIMAL_MET_MINUTES:
            return 20.0  # Optimal activity: substantial risk reduction
        elif total_met_minutes >= ActivityCalculator.WHO_MINIMUM_MET_MINUTES:
            return 10.0  # Minimum activity: moderate risk reduction
        else:
            # Linear reduction below minimum threshold
            return (total_met_minutes / ActivityCalculator.WHO_MINIMUM_MET_MINUTES) * 5.0
    
    @staticmethod
    def _calculate_age_risk(age: int) -> Tuple[float, str]:
        """
        Calculate risk contribution from age.
        
        Diabetes risk increases with age, particularly after 45.
        
        Args:
            age: Age in years
            
        Returns:
            Tuple of (risk_score, description)
        """
        if age < 40:
            return 0.0, "Age is not a significant risk factor"
        elif age < 45:
            return 5.0, "Age contributes minimal risk"
        elif age < 60:
            return 10.0, "Age is a moderate risk factor"
        elif age < 70:
            return 15.0, "Age is a significant risk factor"
        else:
            return 20.0, "Age is a major risk factor"
    
    @staticmethod
    def _calculate_bmi_risk(bmi: float) -> Tuple[float, str]:
        """
        Calculate risk contribution from BMI.
        
        BMI categories and diabetes risk:
        - <18.5: Underweight (some risk)
        - 18.5-24.9: Normal (low risk)
        - 25-29.9: Overweight (moderate risk)
        - 30-34.9: Obese Class I (high risk)
        - ≥35: Obese Class II+ (very high risk)
        
        Args:
            bmi: Body Mass Index
            
        Returns:
            Tuple of (risk_score, description)
        """
        if bmi < 18.5:
            return 5.0, "BMI is below normal - may indicate other health concerns"
        elif bmi < 25:
            return 0.0, "BMI is within healthy range"
        elif bmi < 30:
            return 8.0, "Overweight BMI increases diabetes risk moderately"
        elif bmi < 35:
            return 18.0, "Obesity significantly increases diabetes risk"
        else:
            return 25.0, "Severe obesity greatly increases diabetes risk"
    
    @staticmethod
    def _calculate_sedentary_risk(sitting_hours: float) -> Tuple[float, str]:
        """
        Calculate risk contribution from sedentary behavior.
        
        Prolonged sitting is an independent risk factor for diabetes.
        
        Args:
            sitting_hours: Average hours per day spent sitting
            
        Returns:
            Tuple of (risk_score, description)
        """
        if sitting_hours < 4:
            return 0.0, "Low sedentary time - excellent"
        elif sitting_hours < 6:
            return 3.0, "Moderate sedentary time - acceptable"
        elif sitting_hours < 8:
            return 7.0, "High sedentary time - consider breaking up sitting periods"
        elif sitting_hours < 10:
            return 12.0, "Very high sedentary time - significant risk factor"
        else:
            return 15.0, "Excessive sedentary time - major concern"
    
    @staticmethod
    def _classify_risk_level(risk_score: float) -> DiabetesRiskLevel:
        """
        Classify overall diabetes risk level based on composite score.
        
        Args:
            risk_score: Composite risk score (0-100)
            
        Returns:
            DiabetesRiskLevel: Risk classification
        """
        if risk_score < 25:
            return DiabetesRiskLevel.LOW
        elif risk_score < 50:
            return DiabetesRiskLevel.MODERATE
        elif risk_score < 70:
            return DiabetesRiskLevel.HIGH
        else:
            return DiabetesRiskLevel.VERY_HIGH
    
    @staticmethod
    def _get_activity_contribution_text(
        activity_level: ActivityLevel,
        total_met_minutes: float
    ) -> str:
        """Generate descriptive text for activity contribution."""
        if activity_level == ActivityLevel.HIGH:
            return f"Excellent activity level ({int(total_met_minutes)} MET-min/week) provides strong protection against diabetes"
        elif activity_level == ActivityLevel.MODERATE:
            return f"Good activity level ({int(total_met_minutes)} MET-min/week) provides moderate protection against diabetes"
        else:
            return f"Low activity level ({int(total_met_minutes)} MET-min/week) - increasing activity could significantly reduce risk"
    
    @staticmethod
    def _generate_recommendations(
        metrics: ActivityMetrics,
        activity_input: PhysicalActivityInput,
        risk_level: DiabetesRiskLevel
    ) -> list[str]:
        """
        Generate personalized recommendations based on assessment.
        
        Args:
            metrics: Calculated activity metrics
            activity_input: Original input data
            risk_level: Assessed diabetes risk level
            
        Returns:
            List of personalized recommendations
        """
        recommendations = []
        
        # Activity-based recommendations
        if metrics.activity_level == ActivityLevel.LOW:
            recommendations.append(
                "Aim for at least 150 minutes of moderate-intensity activity per week "
                "(e.g., brisk walking, cycling, swimming)"
            )
            recommendations.append(
                "Start slowly and gradually increase activity - even 10-minute sessions count"
            )
            recommendations.append(
                "Try to include 2 days of muscle-strengthening activities per week"
            )
        elif metrics.activity_level == ActivityLevel.MODERATE:
            recommendations.append(
                "Great work! Try to increase activity towards 300 minutes per week for maximum benefit"
            )
            recommendations.append(
                "Consider adding some vigorous-intensity activities to boost benefits"
            )
        else:  # HIGH
            recommendations.append(
                "Excellent! Maintain your current activity level for optimal health benefits"
            )
            recommendations.append(
                "Ensure adequate rest and recovery between intense sessions"
            )
        
        # Sedentary behavior recommendations
        if activity_input.sitting_hours_per_day > 8:
            recommendations.append(
                "Break up long periods of sitting - stand or walk for 5 minutes every hour"
            )
            recommendations.append(
                "Consider a standing desk or walking meetings to reduce sedentary time"
            )
        elif activity_input.sitting_hours_per_day > 6:
            recommendations.append(
                "Try to break up sitting time with short movement breaks throughout the day"
            )
        
        # BMI-based recommendations
        if activity_input.bmi and activity_input.bmi >= 25:
            recommendations.append(
                "Combine regular physical activity with a balanced diet to achieve healthy weight"
            )
            recommendations.append(
                "Even 5-10% weight loss can significantly reduce diabetes risk"
            )
        
        # High-risk specific recommendations
        if risk_level in [DiabetesRiskLevel.HIGH, DiabetesRiskLevel.VERY_HIGH]:
            recommendations.append(
                "Consider consulting with a healthcare provider for diabetes screening"
            )
            recommendations.append(
                "Work with a certified exercise professional to develop a safe, effective program"
            )
        
        # Family history considerations
        if activity_input.family_history_diabetes:
            recommendations.append(
                "With family history, maintaining high activity levels is especially important"
            )
            recommendations.append(
                "Regular health screenings (e.g., A1C, fasting glucose) are recommended"
            )
        
        # General recommendations
        recommendations.append(
            "Stay hydrated and eat balanced meals around exercise sessions"
        )
        
        return recommendations
