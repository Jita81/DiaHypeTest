# Contributing to DiaHypeTest

Thank you for considering contributing to DiaHypeTest! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Keep discussions professional and on-topic

## How to Contribute

### Reporting Bugs

Before creating a bug report:
1. Check existing issues to avoid duplicates
2. Verify the bug exists in the latest version
3. Collect relevant information (OS, Node version, error logs)

When creating a bug report, include:
- Clear, descriptive title
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable
- Environment details

### Suggesting Features

When suggesting a feature:
- Use a clear, descriptive title
- Provide detailed use case
- Explain why this feature would be useful
- Consider potential implementation approaches

### Pull Requests

1. **Fork and Clone**
   ```bash
   git clone https://github.com/your-username/diahypetest.git
   cd diahypetest
   ```

2. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

3. **Make Changes**
   - Follow the code style guide
   - Add tests for new functionality
   - Update documentation as needed
   - Ensure all tests pass

4. **Commit Changes**
   ```bash
   git add .
   git commit -m "feat: add new feature" 
   # or
   git commit -m "fix: resolve bug"
   ```

   Use conventional commit messages:
   - `feat:` New feature
   - `fix:` Bug fix
   - `docs:` Documentation changes
   - `test:` Adding tests
   - `refactor:` Code refactoring
   - `style:` Code formatting
   - `chore:` Maintenance tasks

5. **Push and Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```
   Then create a pull request on GitHub.

## Development Guidelines

### Code Style

#### TypeScript
- Use TypeScript strict mode
- Define explicit types (avoid `any`)
- Use interfaces for object shapes
- Use type aliases for unions/primitives

#### Naming Conventions
- **Variables/Functions**: camelCase
- **Classes/Interfaces**: PascalCase
- **Constants**: UPPER_SNAKE_CASE
- **Files**: kebab-case.ts or PascalCase.tsx (components)

#### Comments
- Write clear, concise comments
- Document complex logic
- Use JSDoc for functions/classes
- Keep comments up-to-date

### Testing

- Write tests for all new features
- Maintain minimum 80% code coverage
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)

```typescript
describe('FeatureName', () => {
  it('should behave in expected way', () => {
    // Arrange
    const input = 'test';
    
    // Act
    const result = functionUnderTest(input);
    
    // Assert
    expect(result).toBe('expected');
  });
});
```

### Documentation

Update documentation for:
- New features
- API changes
- Configuration changes
- Breaking changes

## Project Structure

### Backend (`/backend`)
```
src/
├── __tests__/       # Test files
├── config/          # Configuration
├── database/        # Database layer
├── middleware/      # Express middleware
├── routes/          # API routes
├── services/        # Business logic
├── types/           # TypeScript types
├── utils/           # Utilities
└── index.ts         # Entry point
```

### Frontend (`/frontend`)
```
src/
├── __tests__/       # Test files
├── components/      # React components
├── pages/           # Page components
├── services/        # API services
├── store/           # State management
├── styles/          # CSS files
├── types/           # TypeScript types
└── App.tsx          # Main component
```

## Review Process

Pull requests are reviewed based on:

1. **Functionality**: Does it work as intended?
2. **Tests**: Are there adequate tests?
3. **Code Quality**: Is the code clean and maintainable?
4. **Documentation**: Is it properly documented?
5. **Style**: Does it follow the style guide?
6. **Performance**: Are there any performance concerns?
7. **Security**: Are there security implications?

## Getting Help

- **Documentation**: Start with README.md
- **Issues**: Search existing issues
- **Discussions**: Use GitHub Discussions
- **Questions**: Tag issues with "question"

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- Release notes
- Project documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

Feel free to:
- Open an issue with the "question" label
- Start a discussion on GitHub
- Reach out to the maintainers

Thank you for contributing to DiaHypeTest! 🎉
