"""
Unit tests for sleep analytics module
"""

import pytest
from datetime import datetime, timedelta
from models import SleepSession, User
from analytics import SleepAnalyzer


class MockSleepSession:
    """Mock SleepSession for testing"""
    def __init__(self, bed_time, wake_time, duration_hours, quality_rating,
                 mood_rating=None, energy_level=None):
        self.bed_time = bed_time
        self.wake_time = wake_time
        self.duration_hours = duration_hours
        self.quality_rating = quality_rating
        self.mood_rating = mood_rating
        self.energy_level = energy_level


@pytest.fixture
def sample_sessions():
    """Create sample sleep sessions for testing"""
    sessions = []
    base_date = datetime.now() - timedelta(days=7)
    
    for i in range(7):
        bed_time = base_date + timedelta(days=i, hours=22)
        wake_time = bed_time + timedelta(hours=7.5 + (i % 2) * 0.5)
        duration = 7.5 + (i % 2) * 0.5
        
        session = MockSleepSession(
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=duration,
            quality_rating=7 + (i % 3),
            mood_rating=6 + (i % 4),
            energy_level=7 + (i % 3)
        )
        sessions.append(session)
    
    return sessions


def test_statistics_calculation(sample_sessions):
    """Test statistical calculations"""
    analyzer = SleepAnalyzer(sample_sessions)
    stats = analyzer._calculate_statistics()
    
    assert stats.total_sessions == 7
    assert 7.0 <= stats.average_duration <= 8.5
    assert 1 <= stats.average_quality <= 10
    assert 0 <= stats.consistency_score <= 100
    assert stats.sleep_debt_hours >= 0


def test_trends_calculation(sample_sessions):
    """Test trend calculations"""
    analyzer = SleepAnalyzer(sample_sessions)
    trends = analyzer._calculate_trends()
    
    assert len(trends) == 7
    for trend in trends:
        assert hasattr(trend, 'date')
        assert hasattr(trend, 'duration')
        assert hasattr(trend, 'quality')


def test_pattern_identification(sample_sessions):
    """Test pattern identification"""
    analyzer = SleepAnalyzer(sample_sessions)
    patterns = analyzer._identify_patterns()
    
    assert "weekday_patterns" in patterns
    assert "average_bedtime" in patterns
    assert isinstance(patterns["weekday_patterns"], dict)


def test_health_insights_insufficient_sleep():
    """Test health insights for insufficient sleep"""
    sessions = []
    base_date = datetime.now() - timedelta(days=5)
    
    # Create sessions with insufficient sleep (6 hours)
    for i in range(5):
        bed_time = base_date + timedelta(days=i, hours=23)
        wake_time = bed_time + timedelta(hours=6)
        
        session = MockSleepSession(
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=6.0,
            quality_rating=5,
            mood_rating=5,
            energy_level=4
        )
        sessions.append(session)
    
    analyzer = SleepAnalyzer(sessions)
    insights = analyzer.get_health_insights()
    
    assert insights.overall_score < 80  # Should have reduced score
    
    # Check for insufficient sleep warning
    categories = [insight.category for insight in insights.insights]
    assert "sleep_duration" in categories
    
    # Check severity
    duration_insights = [i for i in insights.insights if i.category == "sleep_duration"]
    assert any(i.severity in ["warning", "critical"] for i in duration_insights)


def test_health_insights_optimal_sleep():
    """Test health insights for optimal sleep"""
    sessions = []
    base_date = datetime.now() - timedelta(days=5)
    
    # Create sessions with optimal sleep (8 hours, good quality)
    for i in range(5):
        bed_time = base_date + timedelta(days=i, hours=22)
        wake_time = bed_time + timedelta(hours=8)
        
        session = MockSleepSession(
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=8.0,
            quality_rating=8,
            mood_rating=8,
            energy_level=8
        )
        sessions.append(session)
    
    analyzer = SleepAnalyzer(sessions)
    insights = analyzer.get_health_insights()
    
    assert insights.overall_score >= 70  # Should have good score


def test_correlation_calculation(sample_sessions):
    """Test correlation calculations"""
    analyzer = SleepAnalyzer(sample_sessions)
    correlations = analyzer._calculate_correlations()
    
    assert "duration_quality" in correlations
    assert "quality_mood" in correlations
    assert "duration_energy" in correlations
    
    # Correlations should be between -1 and 1
    for value in correlations.values():
        assert -1 <= value <= 1


def test_comprehensive_analysis(sample_sessions):
    """Test comprehensive analysis generation"""
    analyzer = SleepAnalyzer(sample_sessions)
    analysis = analyzer.get_comprehensive_analysis()
    
    assert hasattr(analysis, 'period_days')
    assert hasattr(analysis, 'statistics')
    assert hasattr(analysis, 'trends')
    assert hasattr(analysis, 'patterns')
    assert analysis.period_days >= 1


def test_sleep_debt_calculation():
    """Test sleep debt calculation"""
    sessions = []
    base_date = datetime.now() - timedelta(days=7)
    
    # Create sessions with consistent 6-hour sleep (2 hours below optimal)
    for i in range(7):
        bed_time = base_date + timedelta(days=i, hours=23)
        wake_time = bed_time + timedelta(hours=6)
        
        session = MockSleepSession(
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=6.0,
            quality_rating=7
        )
        sessions.append(session)
    
    analyzer = SleepAnalyzer(sessions)
    stats = analyzer._calculate_statistics()
    
    # Should have significant sleep debt (7 days * 2 hours = 14 hours)
    assert stats.sleep_debt_hours >= 10


def test_consistency_score():
    """Test consistency score calculation"""
    # Test with consistent sleep
    consistent_sessions = []
    base_date = datetime.now() - timedelta(days=5)
    
    for i in range(5):
        bed_time = base_date + timedelta(days=i, hours=22)
        wake_time = bed_time + timedelta(hours=8)
        
        session = MockSleepSession(
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=8.0,
            quality_rating=8
        )
        consistent_sessions.append(session)
    
    analyzer = SleepAnalyzer(consistent_sessions)
    stats = analyzer._calculate_statistics()
    
    # Consistent sleep should have high score
    assert stats.consistency_score >= 90
    
    # Test with inconsistent sleep
    inconsistent_sessions = []
    durations = [5, 9, 6, 10, 5.5]
    
    for i, duration in enumerate(durations):
        bed_time = base_date + timedelta(days=i, hours=22)
        wake_time = bed_time + timedelta(hours=duration)
        
        session = MockSleepSession(
            bed_time=bed_time,
            wake_time=wake_time,
            duration_hours=duration,
            quality_rating=6
        )
        inconsistent_sessions.append(session)
    
    analyzer = SleepAnalyzer(inconsistent_sessions)
    stats = analyzer._calculate_statistics()
    
    # Inconsistent sleep should have lower score
    assert stats.consistency_score < 80


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
