/**
 * Database schema definitions
 */

export const CREATE_ASSESSMENTS_TABLE = `
  CREATE TABLE IF NOT EXISTS assessments (
    id TEXT PRIMARY KEY,
    overall_score INTEGER NOT NULL,
    risk_level TEXT NOT NULL,
    category_scores TEXT NOT NULL,
    recommendations TEXT NOT NULL,
    responses TEXT NOT NULL,
    submitted_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`;

export const CREATE_ASSESSMENTS_INDEX = `
  CREATE INDEX IF NOT EXISTS idx_assessments_submitted_at 
  ON assessments(submitted_at DESC)
`;

export const CREATE_ASSESSMENTS_RISK_INDEX = `
  CREATE INDEX IF NOT EXISTS idx_assessments_risk_level 
  ON assessments(risk_level)
`;
