/**
 * Database connection and operations
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { 
  CREATE_ASSESSMENTS_TABLE, 
  CREATE_ASSESSMENTS_INDEX,
  CREATE_ASSESSMENTS_RISK_INDEX 
} from './schema';
import { AssessmentResult } from '../types/questionnaire';
import { logger } from '../utils/logger';

export class DatabaseService {
  private db: Database.Database;

  constructor(dbPath?: string) {
    const databasePath = dbPath || process.env.DATABASE_PATH || './data/diet_assessment.db';
    
    // Ensure data directory exists
    const dataDir = path.dirname(databasePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    this.db = new Database(databasePath);
    this.db.pragma('journal_mode = WAL'); // Write-Ahead Logging for better performance
    this.initialize();
  }

  /**
   * Initialize database tables
   */
  private initialize(): void {
    try {
      this.db.exec(CREATE_ASSESSMENTS_TABLE);
      this.db.exec(CREATE_ASSESSMENTS_INDEX);
      this.db.exec(CREATE_ASSESSMENTS_RISK_INDEX);
      logger.info('Database initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize database:', error);
      throw error;
    }
  }

  /**
   * Save assessment result to database
   */
  public saveAssessment(assessment: AssessmentResult, responses: unknown): void {
    const stmt = this.db.prepare(`
      INSERT INTO assessments (
        id, overall_score, risk_level, category_scores, 
        recommendations, responses, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      assessment.id,
      assessment.overallScore,
      assessment.riskLevel,
      JSON.stringify(assessment.categoryScores),
      JSON.stringify(assessment.recommendations),
      JSON.stringify(responses),
      assessment.submittedAt.toISOString()
    );

    logger.info(`Assessment ${assessment.id} saved successfully`);
  }

  /**
   * Get assessment by ID
   */
  public getAssessment(id: string): AssessmentResult | null {
    const stmt = this.db.prepare(`
      SELECT * FROM assessments WHERE id = ?
    `);

    const row = stmt.get(id) as DatabaseAssessmentRow | undefined;

    if (!row) {
      return null;
    }

    return this.mapRowToAssessment(row);
  }

  /**
   * Get all assessments with pagination
   */
  public getAllAssessments(limit = 50, offset = 0): AssessmentResult[] {
    const stmt = this.db.prepare(`
      SELECT * FROM assessments 
      ORDER BY submitted_at DESC 
      LIMIT ? OFFSET ?
    `);

    const rows = stmt.all(limit, offset) as DatabaseAssessmentRow[];
    return rows.map(row => this.mapRowToAssessment(row));
  }

  /**
   * Get assessment statistics
   */
  public getStatistics(): AssessmentStatistics {
    const totalStmt = this.db.prepare('SELECT COUNT(*) as count FROM assessments');
    const total = (totalStmt.get() as { count: number }).count;

    const riskDistStmt = this.db.prepare(`
      SELECT risk_level, COUNT(*) as count 
      FROM assessments 
      GROUP BY risk_level
    `);
    const riskDistribution = riskDistStmt.all() as { risk_level: string; count: number }[];

    const avgScoreStmt = this.db.prepare(`
      SELECT AVG(overall_score) as avg_score FROM assessments
    `);
    const avgScore = (avgScoreStmt.get() as { avg_score: number | null }).avg_score || 0;

    return {
      totalAssessments: total,
      averageScore: Math.round(avgScore),
      riskDistribution: riskDistribution.reduce((acc, item) => {
        acc[item.risk_level] = item.count;
        return acc;
      }, {} as Record<string, number>)
    };
  }

  /**
   * Map database row to AssessmentResult
   */
  private mapRowToAssessment(row: DatabaseAssessmentRow): AssessmentResult {
    return {
      id: row.id,
      overallScore: row.overall_score,
      riskLevel: row.risk_level as AssessmentResult['riskLevel'],
      categoryScores: JSON.parse(row.category_scores),
      recommendations: JSON.parse(row.recommendations),
      submittedAt: new Date(row.submitted_at)
    };
  }

  /**
   * Close database connection
   */
  public close(): void {
    this.db.close();
    logger.info('Database connection closed');
  }
}

interface DatabaseAssessmentRow {
  id: string;
  overall_score: number;
  risk_level: string;
  category_scores: string;
  recommendations: string;
  responses: string;
  submitted_at: string;
  created_at: string;
}

export interface AssessmentStatistics {
  totalAssessments: number;
  averageScore: number;
  riskDistribution: Record<string, number>;
}

// Singleton instance
export const db = new DatabaseService();
