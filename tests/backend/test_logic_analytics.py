"""
Unit tests for analytics business logic
Tests the SleepAnalyzer class independently from API endpoints
"""

import pytest
from datetime import datetime, timedelta
from backend.analytics import SleepAnalyzer
from backend.models import SleepSession


@pytest.mark.unit
class TestSleepAnalyzerStatistics:
    """Test sleep statistics calculation"""
    
    def test_calculate_statistics_basic(self, test_user):
        """Test basic statistics calculation"""
        # Create mock sessions
        sessions = []
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=8),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=8.0,
                quality_rating=7,
                mood_rating=7,
                energy_level=7
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        analysis = analyzer.get_comprehensive_analysis()
        
        # Verify statistics
        assert analysis.statistics.average_duration == 8.0
        assert analysis.statistics.average_quality == 7.0
        assert analysis.statistics.average_mood == 7.0
        assert analysis.statistics.total_sessions == 7
    
    def test_calculate_statistics_varied_data(self, test_user):
        """Test statistics with varied sleep data"""
        sessions = []
        durations = [6.0, 7.0, 8.0, 9.0, 7.5, 8.5, 7.0]
        qualities = [5, 6, 8, 9, 7, 8, 6]
        
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=durations[i]),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=durations[i],
                quality_rating=qualities[i],
                mood_rating=qualities[i],
                energy_level=qualities[i]
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        analysis = analyzer.get_comprehensive_analysis()
        
        # Verify average calculations
        expected_avg_duration = sum(durations) / len(durations)
        expected_avg_quality = sum(qualities) / len(qualities)
        
        assert abs(analysis.statistics.average_duration - expected_avg_duration) < 0.01
        assert abs(analysis.statistics.average_quality - expected_avg_quality) < 0.01
    
    def test_consistency_score_calculation(self, test_user):
        """Test consistency score calculation"""
        # Create sessions with consistent durations
        consistent_sessions = []
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=8),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=8.0,  # Very consistent
                quality_rating=7
            )
            consistent_sessions.append(session)
        
        analyzer = SleepAnalyzer(consistent_sessions)
        analysis = analyzer.get_comprehensive_analysis()
        
        # Consistent sleep should have high score
        assert analysis.statistics.consistency_score > 90
        
        # Create sessions with inconsistent durations
        inconsistent_sessions = []
        durations = [5.0, 9.0, 4.0, 10.0, 6.0, 11.0, 5.5]
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=durations[i]),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=durations[i],
                quality_rating=7
            )
            inconsistent_sessions.append(session)
        
        analyzer = SleepAnalyzer(inconsistent_sessions)
        analysis = analyzer.get_comprehensive_analysis()
        
        # Inconsistent sleep should have lower score
        assert analysis.statistics.consistency_score < 60
    
    def test_sleep_debt_calculation(self, test_user):
        """Test sleep debt calculation"""
        # Create sessions with insufficient sleep
        sessions = []
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=6),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=6.0,  # 1-2 hours short of optimal
                quality_rating=6
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        analysis = analyzer.get_comprehensive_analysis()
        
        # Should have accumulated sleep debt
        assert analysis.statistics.sleep_debt_hours > 5


@pytest.mark.unit
class TestSleepAnalyzerTrends:
    """Test trend calculation"""
    
    def test_calculate_trends(self, test_user):
        """Test trend data generation"""
        sessions = []
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=8),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=8.0,
                quality_rating=7,
                mood_rating=7,
                energy_level=7
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        analysis = analyzer.get_comprehensive_analysis()
        
        # Should have trends for all sessions
        assert len(analysis.trends) == 7
        
        # Each trend should have required fields
        for trend in analysis.trends:
            assert trend.date is not None
            assert trend.duration > 0
            assert trend.quality is not None


@pytest.mark.unit
class TestSleepAnalyzerPatterns:
    """Test pattern identification"""
    
    def test_weekday_patterns(self, test_user):
        """Test weekday pattern identification"""
        sessions = []
        
        # Create 14 days of data to cover all weekdays
        for i in range(14):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=8),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=7.5 + (i % 2),  # Vary by odd/even
                quality_rating=7 + (i % 3)
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        analysis = analyzer.get_comprehensive_analysis()
        
        # Should have weekday patterns
        assert "weekday_patterns" in analysis.patterns
        patterns = analysis.patterns["weekday_patterns"]
        
        # Each weekday should have data
        for day, data in patterns.items():
            assert "avg_duration" in data
            assert "avg_quality" in data
            assert "count" in data
            assert data["count"] > 0
    
    def test_bedtime_patterns(self, test_user):
        """Test bedtime pattern calculation"""
        sessions = []
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=8),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=8.0,
                quality_rating=7
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        analysis = analyzer.get_comprehensive_analysis()
        
        # Should have average bedtime
        assert "average_bedtime" in analysis.patterns
        assert analysis.patterns["average_bedtime"] is not None


@pytest.mark.unit
class TestHealthInsightsGeneration:
    """Test health insights generation"""
    
    def test_generate_insights_optimal_sleep(self, test_user):
        """Test insights for optimal sleep"""
        sessions = []
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=8),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=8.0,  # Optimal
                quality_rating=8,  # Good quality
                mood_rating=8,
                energy_level=8
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        insights = analyzer.get_health_insights()
        
        # Should have high overall score
        assert insights.overall_score > 70
        
        # Should have some insights
        assert len(insights.insights) > 0
    
    def test_generate_insights_insufficient_sleep(self, test_user):
        """Test insights for insufficient sleep"""
        sessions = []
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=5),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=5.0,  # Insufficient
                quality_rating=5,
                mood_rating=5,
                energy_level=4
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        insights = analyzer.get_health_insights()
        
        # Should have lower score
        assert insights.overall_score < 70
        
        # Should have warning about insufficient sleep
        categories = [insight.category for insight in insights.insights]
        assert "sleep_duration" in categories
        
        # Should have warning or critical severity
        severities = [insight.severity for insight in insights.insights]
        assert "warning" in severities or "critical" in severities
    
    def test_generate_insights_poor_quality(self, test_user):
        """Test insights for poor sleep quality"""
        sessions = []
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=8),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=8.0,
                quality_rating=3,  # Poor quality
                mood_rating=4,
                energy_level=4
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        insights = analyzer.get_health_insights()
        
        # Should have warning about poor quality
        categories = [insight.category for insight in insights.insights]
        assert "sleep_quality" in categories
    
    def test_calculate_correlations(self, test_user):
        """Test correlation calculation"""
        sessions = []
        for i in range(10):
            # Create correlation: higher duration = higher quality
            duration = 7.0 + i * 0.2
            quality = 5 + i
            
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=duration),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=duration,
                quality_rating=min(quality, 10),
                mood_rating=min(quality, 10),
                energy_level=min(quality, 10)
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        insights = analyzer.get_health_insights()
        
        # Should have correlations
        assert len(insights.correlations) > 0
        
        # Correlation values should be between -1 and 1
        for key, value in insights.correlations.items():
            assert -1 <= value <= 1


@pytest.mark.unit
class TestEdgeCases:
    """Test edge cases in analytics"""
    
    def test_single_session_analysis(self, test_user):
        """Test analysis with only one session"""
        session = SleepSession(
            id=1,
            user_id=test_user.id,
            bed_time=datetime.now() - timedelta(hours=8),
            wake_time=datetime.now(),
            duration_hours=8.0,
            quality_rating=7
        )
        
        analyzer = SleepAnalyzer([session])
        analysis = analyzer.get_comprehensive_analysis()
        
        # Should still work with single session
        assert analysis.statistics.total_sessions == 1
        assert analysis.statistics.average_duration == 8.0
    
    def test_sessions_without_optional_fields(self, test_user):
        """Test analysis with sessions missing optional fields"""
        sessions = []
        for i in range(7):
            session = SleepSession(
                id=i+1,
                user_id=test_user.id,
                bed_time=datetime.now() - timedelta(days=i+1, hours=8),
                wake_time=datetime.now() - timedelta(days=i+1),
                duration_hours=8.0,
                quality_rating=7,
                mood_rating=None,  # Optional
                energy_level=None  # Optional
            )
            sessions.append(session)
        
        analyzer = SleepAnalyzer(sessions)
        analysis = analyzer.get_comprehensive_analysis()
        
        # Should handle None values
        assert analysis.statistics.average_mood is None
        assert analysis.statistics.average_energy is None
