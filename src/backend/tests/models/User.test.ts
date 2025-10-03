import { UserModel } from '../../models/User';

/**
 * User Model Tests
 */

describe('User Model', () => {
  describe('User Creation', () => {
    it('should create a new user with hashed password', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      const user = await UserModel.create(userData);

      expect(user.email).toBe(userData.email);
      expect(user.name).toBe(userData.name);
      expect(user.password).not.toBe(userData.password); // Password should be hashed
      expect(user.createdAt).toBeDefined();
      expect(user.updatedAt).toBeDefined();
    });

    it('should not allow duplicate emails', async () => {
      const userData = {
        email: 'duplicate@example.com',
        password: 'password123',
        name: 'User One',
      };

      await UserModel.create(userData);

      await expect(
        UserModel.create({
          ...userData,
          name: 'User Two',
        })
      ).rejects.toThrow();
    });

    it('should validate email format', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'password123',
        name: 'Test User',
      };

      await expect(UserModel.create(userData)).rejects.toThrow();
    });

    it('should require password to be at least 8 characters', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'short',
        name: 'Test User',
      };

      await expect(UserModel.create(userData)).rejects.toThrow();
    });
  });

  describe('Password Comparison', () => {
    it('should correctly compare passwords', async () => {
      const password = 'mySecurePassword123';
      const user = await UserModel.create({
        email: 'test@example.com',
        password,
        name: 'Test User',
      });

      // Need to fetch user with password field
      const userWithPassword = await UserModel.findById(user._id).select('+password');

      const isMatch = await userWithPassword!.comparePassword(password);
      expect(isMatch).toBe(true);

      const isNotMatch = await userWithPassword!.comparePassword('wrongPassword');
      expect(isNotMatch).toBe(false);
    });
  });

  describe('JSON Transformation', () => {
    it('should not include password in JSON output', async () => {
      const user = await UserModel.create({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      });

      const userJSON = user.toJSON();

      expect(userJSON).not.toHaveProperty('password');
      expect(userJSON).not.toHaveProperty('_id');
      expect(userJSON).toHaveProperty('id');
      expect(userJSON).not.toHaveProperty('__v');
    });
  });
});
