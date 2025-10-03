# Contributing to Diet Assessment Questionnaire

Thank you for considering contributing to this project! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Prioritize the project's goals and user needs

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in Issues
2. Create a new issue with:
   - Clear, descriptive title
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details (OS, Node version, etc.)

### Suggesting Features

1. Check existing feature requests
2. Create a new issue describing:
   - The problem you're trying to solve
   - Your proposed solution
   - Alternative solutions considered
   - Impact on existing functionality

### Pull Requests

1. **Fork and Clone**
```bash
git clone https://github.com/your-username/diet-assessment.git
cd diet-assessment
```

2. **Create a Branch**
```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

3. **Make Changes**
   - Write clean, readable code
   - Follow existing code style
   - Add tests for new functionality
   - Update documentation as needed

4. **Test Your Changes**
```bash
npm test
npm run lint
```

5. **Commit**
```bash
git add .
git commit -m "feat: add new feature" # Use conventional commits
```

6. **Push and Create PR**
```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Development Guidelines

### Code Style

- **TypeScript**: Use strict type checking
- **Formatting**: Follow existing patterns
- **Naming**:
  - Variables: `camelCase`
  - Constants: `UPPER_SNAKE_CASE`
  - Components: `PascalCase`
  - Files: Match component/class name

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new assessment category
fix: resolve questionnaire save issue
docs: update API documentation
test: add unit tests for AssessmentService
refactor: simplify scoring algorithm
style: format code with prettier
chore: update dependencies
```

### Testing Requirements

- All new features must include tests
- Maintain or improve code coverage (70%+ target)
- Tests must pass before PR approval

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- AssessmentService.test.ts
```

### Documentation

- Update README.md for user-facing changes
- Update API_DOCUMENTATION.md for API changes
- Add JSDoc comments for functions
- Include inline comments for complex logic

## Project Structure

```
src/
├── backend/          # Backend API
│   ├── controllers/  # Route handlers
│   ├── models/       # Database models
│   ├── routes/       # API routes
│   ├── services/     # Business logic
│   └── middleware/   # Express middleware
├── frontend/         # React frontend
│   └── src/
│       ├── components/  # React components
│       ├── services/    # API & services
│       └── store/       # Redux store
└── shared/           # Shared types
```

## Backend Development

### Adding a New API Endpoint

1. **Define Types** (`src/shared/types.ts`)
```typescript
export interface NewFeature {
  id: string;
  name: string;
}
```

2. **Create Model** (`src/backend/models/`)
```typescript
const NewFeatureSchema = new Schema({ /* ... */ });
export const NewFeatureModel = mongoose.model('NewFeature', NewFeatureSchema);
```

3. **Create Controller** (`src/backend/controllers/`)
```typescript
export const getNewFeature = async (req: AuthRequest, res: Response) => {
  // Implementation
};
```

4. **Add Routes** (`src/backend/routes/`)
```typescript
router.get('/new-feature', authenticate, asyncHandler(getNewFeature));
```

5. **Write Tests** (`src/backend/tests/`)

### Database Migrations

- Document schema changes in comments
- Ensure backward compatibility when possible
- Test with existing data

## Frontend Development

### Adding a New Component

1. **Create Component File**
```typescript
// src/frontend/src/components/NewFeature/NewFeature.tsx
export default function NewFeature() {
  // Implementation
}
```

2. **Add Styles** (if needed)
```css
/* Use Tailwind classes or add to index.css */
```

3. **Connect to Redux** (if needed)
```typescript
import { useSelector, useDispatch } from 'react-redux';
// Implementation
```

4. **Write Tests**
```typescript
import { render, screen } from '@testing-library/react';
import NewFeature from './NewFeature';
// Tests
```

### State Management

- Use Redux for global state
- Use local state for component-specific data
- Keep actions and reducers focused and simple

## Testing

### Backend Tests

```typescript
// Unit test example
describe('AssessmentService', () => {
  it('should calculate risk score', () => {
    // Test implementation
  });
});

// Integration test example
describe('POST /api/v1/auth/register', () => {
  it('should register new user', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ /* data */ });
    expect(response.status).toBe(201);
  });
});
```

### Frontend Tests

```typescript
import { render, screen, fireEvent } from '@testing-library/react';

test('renders component', () => {
  render(<Component />);
  expect(screen.getByText('Expected Text')).toBeInTheDocument();
});
```

## Review Process

### What Reviewers Look For

1. **Functionality**: Does it work as intended?
2. **Tests**: Are there adequate tests?
3. **Code Quality**: Is it readable and maintainable?
4. **Documentation**: Is it properly documented?
5. **Performance**: Are there any performance concerns?
6. **Security**: Are there any security issues?

### Getting Your PR Merged

1. Respond to review comments promptly
2. Make requested changes
3. Keep PR focused on one feature/fix
4. Rebase on main if needed
5. Squash commits if requested

## Performance Considerations

- Optimize database queries (use indexes)
- Minimize API calls from frontend
- Use pagination for large datasets
- Implement caching where appropriate
- Profile before optimizing

## Security Considerations

- Never commit secrets or API keys
- Validate and sanitize all inputs
- Use parameterized queries
- Keep dependencies updated
- Follow OWASP guidelines

## Release Process

1. Update version in package.json
2. Update CHANGELOG.md
3. Create release branch
4. Run full test suite
5. Create GitHub release
6. Deploy to staging
7. Deploy to production

## Questions?

- Open an issue for questions
- Join discussions in existing issues
- Reach out to maintainers

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing! 🎉
