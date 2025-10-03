# Contributing to Lifestyle Assessment Component

Thank you for considering contributing to this project! We welcome contributions from everyone.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in Issues
2. If not, create a new issue with:
   - Clear, descriptive title
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Your environment (OS, Node version, etc.)

### Suggesting Features

1. Check if the feature has already been suggested
2. Create a new issue with:
   - Clear description of the feature
   - Use cases
   - Potential implementation approach

### Pull Requests

1. Fork the repository
2. Create a new branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Make your changes:
   - Write clean, readable code
   - Follow existing code style
   - Add tests for new features
   - Update documentation

4. Run tests and linting:
   ```bash
   npm test
   npm run lint
   ```

5. Commit with clear messages:
   ```bash
   git commit -m "Add feature: description"
   ```

6. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

7. Create a Pull Request:
   - Clear description of changes
   - Reference any related issues
   - Include screenshots for UI changes

## Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/lifestyle-assessment.git
   cd lifestyle-assessment
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

## Code Style

### JavaScript/React

- Use ES6+ features
- Use functional components with hooks
- Follow ESLint configuration
- Use Prettier for formatting
- Use meaningful variable names
- Add JSDoc comments for complex functions

### CSS

- Use CSS variables for theming
- Follow BEM naming convention
- Mobile-first responsive design
- Maintain accessibility standards

### Testing

- Write tests for all new features
- Maintain >80% code coverage
- Test accessibility features
- Test error handling

## Project Structure

```
src/
├── client/         # Frontend React code
├── server/         # Backend Express code
└── tests/          # Test files
```

## Commit Message Guidelines

Use conventional commits:

- `feat: Add new feature`
- `fix: Fix bug`
- `docs: Update documentation`
- `style: Format code`
- `refactor: Refactor code`
- `test: Add tests`
- `chore: Update dependencies`

## Review Process

1. All PRs require review before merging
2. Address review comments promptly
3. Keep PRs focused and small
4. Update your PR based on feedback

## Questions?

Feel free to open an issue for questions or reach out to maintainers.

Thank you for contributing! 🎉
