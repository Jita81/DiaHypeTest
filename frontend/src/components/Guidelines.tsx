/**
 * Guidelines component displaying WHO physical activity recommendations.
 */

import '../styles/Guidelines.css';

const Guidelines = () => {
  return (
    <div className="guidelines" role="region" aria-labelledby="guidelines-title">
      <h3 id="guidelines-title">WHO Physical Activity Guidelines</h3>
      
      <div className="guidelines-grid">
        <div className="guideline-card">
          <div className="guideline-icon" aria-hidden="true">🚶</div>
          <h4>Moderate Activity</h4>
          <p className="guideline-amount">150-300 minutes/week</p>
          <ul>
            <li>Brisk walking</li>
            <li>Cycling (leisure)</li>
            <li>Water aerobics</li>
            <li>Doubles tennis</li>
          </ul>
        </div>

        <div className="guideline-card">
          <div className="guideline-icon" aria-hidden="true">🏃</div>
          <h4>Vigorous Activity</h4>
          <p className="guideline-amount">75-150 minutes/week</p>
          <ul>
            <li>Running or jogging</li>
            <li>Swimming laps</li>
            <li>Singles tennis</li>
            <li>Aerobic dance</li>
          </ul>
        </div>

        <div className="guideline-card">
          <div className="guideline-icon" aria-hidden="true">💪</div>
          <h4>Strength Training</h4>
          <p className="guideline-amount">2+ days/week</p>
          <ul>
            <li>Weight training</li>
            <li>Resistance bands</li>
            <li>Bodyweight exercises</li>
            <li>Yoga</li>
          </ul>
        </div>
      </div>

      <div className="info-box">
        <p>
          <strong>Diabetes Prevention:</strong> Regular physical activity can reduce your risk
          of developing type 2 diabetes by 30-40%. Even small increases in activity level can
          have significant health benefits.
        </p>
      </div>
    </div>
  );
};

export default Guidelines;
