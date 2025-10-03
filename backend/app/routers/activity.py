"""
API router for physical activity assessment endpoints.

This module defines REST API endpoints for:
- Submitting activity assessments
- Retrieving assessment results
- Getting activity guidelines
"""

from fastapi import APIRouter, HTTPException, status
from app.models.activity import (
    PhysicalActivityInput,
    ActivityAssessmentResponse,
    ActivityMetrics,
    DiabetesRiskAssessment,
)
from app.services.activity_calculator import ActivityCalculator
from typing import Dict

router = APIRouter()


@router.post(
    "/activity/assess",
    response_model=ActivityAssessmentResponse,
    status_code=status.HTTP_200_OK,
    summary="Assess physical activity and diabetes risk",
    description="Submit physical activity data to receive comprehensive assessment including "
                "activity metrics, diabetes risk evaluation, and personalized recommendations.",
)
async def assess_physical_activity(
    activity_data: PhysicalActivityInput
) -> ActivityAssessmentResponse:
    """
    Assess physical activity level and calculate diabetes risk.
    
    This endpoint:
    1. Validates input data
    2. Calculates activity metrics (MET-minutes, activity level)
    3. Assesses diabetes risk based on activity and other factors
    4. Provides personalized recommendations
    
    Args:
        activity_data: Physical activity questionnaire responses
        
    Returns:
        ActivityAssessmentResponse: Complete assessment with metrics and risk evaluation
        
    Raises:
        HTTPException: If validation fails or calculation errors occur
    """
    try:
        # Calculate activity metrics
        metrics = ActivityCalculator.calculate_metrics(activity_data)
        
        # Assess diabetes risk
        risk_assessment = ActivityCalculator.assess_diabetes_risk(
            activity_data,
            metrics
        )
        
        return ActivityAssessmentResponse(
            metrics=metrics,
            risk_assessment=risk_assessment
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid input data: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing assessment: {str(e)}"
        )


@router.get(
    "/activity/guidelines",
    response_model=Dict,
    summary="Get WHO physical activity guidelines",
    description="Retrieve World Health Organization guidelines for physical activity.",
)
async def get_activity_guidelines() -> Dict:
    """
    Get WHO physical activity guidelines and recommendations.
    
    Returns:
        Dict: Comprehensive guidelines for different age groups and conditions
    """
    return {
        "who_guidelines_2020": {
            "adults_18_64": {
                "moderate_intensity": {
                    "minimum_minutes_per_week": 150,
                    "optimal_minutes_per_week": 300,
                    "examples": [
                        "Brisk walking",
                        "Cycling at moderate pace",
                        "Water aerobics",
                        "Doubles tennis",
                        "Active gardening"
                    ]
                },
                "vigorous_intensity": {
                    "minimum_minutes_per_week": 75,
                    "optimal_minutes_per_week": 150,
                    "examples": [
                        "Running or jogging",
                        "Swimming laps",
                        "Singles tennis",
                        "Aerobic dance",
                        "Cycling fast or uphill"
                    ]
                },
                "muscle_strengthening": {
                    "days_per_week": 2,
                    "examples": [
                        "Weight training",
                        "Resistance band exercises",
                        "Push-ups and sit-ups",
                        "Heavy gardening (digging)",
                        "Yoga"
                    ]
                }
            },
            "older_adults_65_plus": {
                "same_as_adults": True,
                "additional": [
                    "Focus on balance and coordination 3+ days per week",
                    "Include functional multi-component exercises",
                    "Adjust intensity based on fitness level"
                ]
            },
            "diabetes_prevention": {
                "recommended_met_minutes_per_week": 600,
                "risk_reduction": "30-40% reduction in type 2 diabetes risk",
                "key_points": [
                    "Any activity is better than none",
                    "Break up prolonged sitting",
                    "Combine aerobic and resistance training",
                    "Consistency is key - aim for regular weekly activity"
                ]
            }
        },
        "met_values": {
            "vigorous": 8.0,
            "moderate": 4.0,
            "walking": 3.3
        },
        "sedentary_behavior": {
            "recommendation": "Limit sedentary time to less than 7-8 hours per day",
            "breaks": "Stand up or move for 5 minutes every hour of sitting"
        }
    }


@router.get(
    "/activity/risk-info",
    response_model=Dict,
    summary="Get diabetes risk information",
    description="Retrieve information about diabetes risk factors and prevention.",
)
async def get_diabetes_risk_info() -> Dict:
    """
    Get information about diabetes risk factors and prevention.
    
    Returns:
        Dict: Educational information about diabetes and physical activity
    """
    return {
        "type_2_diabetes_overview": {
            "description": "Type 2 diabetes is a chronic condition affecting how the body processes blood sugar (glucose)",
            "prevalence": "Over 460 million people worldwide have diabetes",
            "prevention": "Up to 80% of type 2 diabetes cases are preventable"
        },
        "risk_factors": {
            "modifiable": [
                {
                    "factor": "Physical inactivity",
                    "impact": "Major risk factor - regular activity reduces risk by 30-40%",
                    "action": "Engage in at least 150 minutes of moderate activity per week"
                },
                {
                    "factor": "Overweight/obesity",
                    "impact": "BMI ≥25 significantly increases risk",
                    "action": "Achieve and maintain healthy weight through diet and exercise"
                },
                {
                    "factor": "Sedentary behavior",
                    "impact": "Independent risk factor - each additional 2 hours of sitting increases risk by 7%",
                    "action": "Break up sitting time every hour"
                },
                {
                    "factor": "Poor diet",
                    "impact": "High sugar and processed food intake increases risk",
                    "action": "Follow balanced, whole-food diet"
                }
            ],
            "non_modifiable": [
                {
                    "factor": "Age",
                    "impact": "Risk increases after age 45"
                },
                {
                    "factor": "Family history",
                    "impact": "Having parent or sibling with diabetes increases risk"
                },
                {
                    "factor": "Ethnicity",
                    "impact": "Higher risk in certain ethnic groups"
                }
            ]
        },
        "exercise_benefits": {
            "immediate": [
                "Lowers blood sugar levels",
                "Increases insulin sensitivity",
                "Reduces stress"
            ],
            "long_term": [
                "30-40% reduction in type 2 diabetes risk",
                "Improved cardiovascular health",
                "Better weight management",
                "Reduced inflammation",
                "Enhanced mental well-being"
            ],
            "mechanisms": [
                "Muscles use glucose during activity, lowering blood sugar",
                "Regular exercise increases insulin sensitivity",
                "Activity helps maintain healthy weight",
                "Exercise reduces visceral fat (belly fat)"
            ]
        },
        "getting_started": [
            "Start with just 10 minutes of activity and gradually increase",
            "Choose activities you enjoy - sustainability is key",
            "Set realistic goals and track progress",
            "Find an exercise buddy for accountability",
            "Consult healthcare provider if you have existing health conditions"
        ]
    }
