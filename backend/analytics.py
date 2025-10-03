"""
Sleep analytics and insights generation
Analyzes sleep patterns and provides health-related insights
"""

from typing import List, Dict
from datetime import datetime, time
import numpy as np
from collections import defaultdict

from models import SleepSession
from schemas import (
    SleepAnalysis,
    SleepStatistics,
    SleepTrend,
    HealthInsights,
    HealthInsight
)


class SleepAnalyzer:
    """Analyzes sleep data and generates insights"""
    
    # Recommended sleep duration ranges (hours)
    OPTIMAL_SLEEP_MIN = 7.0
    OPTIMAL_SLEEP_MAX = 9.0
    
    def __init__(self, sessions: List[SleepSession]):
        """
        Initialize analyzer with sleep sessions
        
        Args:
            sessions: List of SleepSession objects to analyze
        """
        self.sessions = sessions
    
    def get_comprehensive_analysis(self) -> SleepAnalysis:
        """
        Generate comprehensive sleep analysis
        
        Returns:
            SleepAnalysis object with statistics, trends, and patterns
        """
        statistics = self._calculate_statistics()
        trends = self._calculate_trends()
        patterns = self._identify_patterns()
        
        period_days = (
            self.sessions[-1].bed_time - self.sessions[0].bed_time
        ).days + 1 if len(self.sessions) > 1 else 1
        
        return SleepAnalysis(
            period_days=period_days,
            statistics=statistics,
            trends=trends,
            patterns=patterns
        )
    
    def _calculate_statistics(self) -> SleepStatistics:
        """Calculate aggregate sleep statistics"""
        durations = [s.duration_hours for s in self.sessions]
        qualities = [s.quality_rating for s in self.sessions]
        moods = [s.mood_rating for s in self.sessions if s.mood_rating is not None]
        energies = [s.energy_level for s in self.sessions if s.energy_level is not None]
        
        # Calculate averages
        avg_duration = np.mean(durations)
        avg_quality = np.mean(qualities)
        avg_mood = np.mean(moods) if moods else None
        avg_energy = np.mean(energies) if energies else None
        
        # Calculate consistency score (based on standard deviation)
        # Lower std deviation = higher consistency
        duration_std = np.std(durations)
        max_std = 3.0  # Assume max reasonable std is 3 hours
        consistency_score = max(0, 100 * (1 - duration_std / max_std))
        
        # Calculate sleep debt (cumulative difference from optimal)
        optimal_duration = (self.OPTIMAL_SLEEP_MIN + self.OPTIMAL_SLEEP_MAX) / 2
        sleep_debt = sum(optimal_duration - d for d in durations if d < optimal_duration)
        
        return SleepStatistics(
            average_duration=round(avg_duration, 2),
            average_quality=round(avg_quality, 2),
            average_mood=round(avg_mood, 2) if avg_mood else None,
            average_energy=round(avg_energy, 2) if avg_energy else None,
            total_sessions=len(self.sessions),
            consistency_score=round(consistency_score, 1),
            sleep_debt_hours=round(sleep_debt, 1)
        )
    
    def _calculate_trends(self) -> List[SleepTrend]:
        """Calculate daily trends for visualization"""
        trends = []
        
        for session in self.sessions:
            trends.append(SleepTrend(
                date=session.bed_time.strftime("%Y-%m-%d"),
                duration=round(session.duration_hours, 2),
                quality=session.quality_rating,
                mood=session.mood_rating,
                energy=session.energy_level
            ))
        
        return trends
    
    def _identify_patterns(self) -> Dict:
        """Identify patterns in sleep data"""
        # Analyze by day of week
        weekday_data = defaultdict(lambda: {"durations": [], "qualities": []})
        
        for session in self.sessions:
            weekday = session.bed_time.strftime("%A")
            weekday_data[weekday]["durations"].append(session.duration_hours)
            weekday_data[weekday]["qualities"].append(session.quality_rating)
        
        # Calculate averages by weekday
        weekday_patterns = {}
        for day, data in weekday_data.items():
            weekday_patterns[day] = {
                "avg_duration": round(np.mean(data["durations"]), 2),
                "avg_quality": round(np.mean(data["qualities"]), 2),
                "count": len(data["durations"])
            }
        
        # Identify bedtime patterns (early vs late)
        bedtimes = [s.bed_time.time() for s in self.sessions]
        avg_bedtime_hour = np.mean([
            t.hour + t.minute / 60 for t in bedtimes
        ])
        
        # Convert to readable format
        avg_bedtime_hour_12 = avg_bedtime_hour % 12 or 12
        avg_bedtime_minute = int((avg_bedtime_hour % 1) * 60)
        period = "PM" if avg_bedtime_hour >= 12 else "AM"
        
        return {
            "weekday_patterns": weekday_patterns,
            "average_bedtime": f"{int(avg_bedtime_hour_12)}:{avg_bedtime_minute:02d} {period}",
            "most_consistent_day": max(
                weekday_patterns.items(),
                key=lambda x: x[1]["avg_quality"]
            )[0] if weekday_patterns else None
        }
    
    def get_health_insights(self) -> HealthInsights:
        """
        Generate health insights based on sleep patterns
        
        Returns:
            HealthInsights object with actionable recommendations
        """
        insights = []
        statistics = self._calculate_statistics()
        
        # Analyze sleep duration
        if statistics.average_duration < self.OPTIMAL_SLEEP_MIN:
            insights.append(HealthInsight(
                category="sleep_duration",
                severity="warning",
                title="Insufficient Sleep Duration",
                description=f"Your average sleep duration is {statistics.average_duration:.1f} hours, "
                           f"which is below the recommended {self.OPTIMAL_SLEEP_MIN}-{self.OPTIMAL_SLEEP_MAX} hours.",
                recommendation="Try to go to bed 30-60 minutes earlier to increase your sleep duration. "
                              "Insufficient sleep can impact cognitive function, mood, and immune system."
            ))
        elif statistics.average_duration > self.OPTIMAL_SLEEP_MAX:
            insights.append(HealthInsight(
                category="sleep_duration",
                severity="info",
                title="Extended Sleep Duration",
                description=f"Your average sleep duration is {statistics.average_duration:.1f} hours, "
                           f"which is above the typical recommendation.",
                recommendation="While occasional long sleep is normal, consistently sleeping more than 9 hours "
                              "may indicate underlying health issues. Consider consulting a healthcare provider."
            ))
        else:
            insights.append(HealthInsight(
                category="sleep_duration",
                severity="info",
                title="Optimal Sleep Duration",
                description=f"Your average sleep duration of {statistics.average_duration:.1f} hours "
                           "is within the recommended range.",
                recommendation="Maintain your current sleep schedule for continued health benefits."
            ))
        
        # Analyze sleep quality
        if statistics.average_quality < 5:
            insights.append(HealthInsight(
                category="sleep_quality",
                severity="critical",
                title="Poor Sleep Quality",
                description=f"Your average sleep quality rating is {statistics.average_quality:.1f}/10, "
                           "indicating significant sleep disturbances.",
                recommendation="Consider improving sleep hygiene: maintain consistent sleep schedule, "
                              "reduce screen time before bed, keep bedroom cool and dark. "
                              "If issues persist, consult a sleep specialist."
            ))
        elif statistics.average_quality < 7:
            insights.append(HealthInsight(
                category="sleep_quality",
                severity="warning",
                title="Moderate Sleep Quality",
                description=f"Your average sleep quality rating is {statistics.average_quality:.1f}/10.",
                recommendation="Focus on sleep hygiene improvements: establish a relaxing bedtime routine, "
                              "avoid caffeine after 2 PM, exercise regularly but not close to bedtime."
            ))
        
        # Analyze consistency
        if statistics.consistency_score < 60:
            insights.append(HealthInsight(
                category="consistency",
                severity="warning",
                title="Irregular Sleep Schedule",
                description=f"Your sleep consistency score is {statistics.consistency_score:.0f}/100, "
                           "indicating significant variability in sleep patterns.",
                recommendation="Try to maintain consistent bed and wake times, even on weekends. "
                              "Irregular sleep patterns can disrupt circadian rhythms and affect health."
            ))
        
        # Analyze sleep debt
        if statistics.sleep_debt_hours > 10:
            insights.append(HealthInsight(
                category="sleep_debt",
                severity="critical",
                title="Significant Sleep Debt",
                description=f"You have accumulated {statistics.sleep_debt_hours:.1f} hours of sleep debt.",
                recommendation="Prioritize catching up on sleep by going to bed earlier. "
                              "Chronic sleep debt increases risk of cardiovascular disease, diabetes, and obesity."
            ))
        elif statistics.sleep_debt_hours > 5:
            insights.append(HealthInsight(
                category="sleep_debt",
                severity="warning",
                title="Moderate Sleep Debt",
                description=f"You have accumulated {statistics.sleep_debt_hours:.1f} hours of sleep debt.",
                recommendation="Add 30-60 minutes to your nightly sleep to gradually reduce sleep debt."
            ))
        
        # Calculate correlations
        correlations = self._calculate_correlations()
        
        # Generate overall health score (0-100)
        overall_score = self._calculate_overall_score(statistics, insights)
        
        return HealthInsights(
            overall_score=round(overall_score, 1),
            insights=insights,
            correlations=correlations
        )
    
    def _calculate_correlations(self) -> Dict[str, float]:
        """Calculate correlations between sleep and health metrics"""
        correlations = {}
        
        # Correlation between sleep duration and quality
        durations = [s.duration_hours for s in self.sessions]
        qualities = [s.quality_rating for s in self.sessions]
        
        if len(durations) > 2:
            correlations["duration_quality"] = round(
                float(np.corrcoef(durations, qualities)[0, 1]), 3
            )
        
        # Correlation between sleep quality and mood
        quality_mood_pairs = [
            (s.quality_rating, s.mood_rating)
            for s in self.sessions
            if s.mood_rating is not None
        ]
        
        if len(quality_mood_pairs) > 2:
            qualities, moods = zip(*quality_mood_pairs)
            correlations["quality_mood"] = round(
                float(np.corrcoef(qualities, moods)[0, 1]), 3
            )
        
        # Correlation between sleep duration and energy
        duration_energy_pairs = [
            (s.duration_hours, s.energy_level)
            for s in self.sessions
            if s.energy_level is not None
        ]
        
        if len(duration_energy_pairs) > 2:
            durations, energies = zip(*duration_energy_pairs)
            correlations["duration_energy"] = round(
                float(np.corrcoef(durations, energies)[0, 1]), 3
            )
        
        return correlations
    
    def _calculate_overall_score(self, statistics: SleepStatistics, insights: List[HealthInsight]) -> float:
        """Calculate overall sleep health score"""
        score = 100.0
        
        # Deduct points based on severity of insights
        for insight in insights:
            if insight.severity == "critical":
                score -= 20
            elif insight.severity == "warning":
                score -= 10
        
        # Bonus for good consistency
        score += (statistics.consistency_score - 50) * 0.2
        
        # Ensure score is within bounds
        return max(0, min(100, score))
