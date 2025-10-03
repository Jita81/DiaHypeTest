/**
 * Test setup configuration
 */

// Set test environment
process.env.NODE_ENV = 'test';
process.env.DATABASE_PATH = ':memory:';
process.env.LOG_LEVEL = 'error';

// Global test timeout
jest.setTimeout(10000);
