# Contributing to Sleep Assessment

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Maintain professional communication

## Getting Started

1. **Fork the repository**
2. **Clone your fork**
   ```bash
   git clone https://github.com/your-username/sleep-assessment.git
   cd sleep-assessment
   ```
3. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Setup

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed setup instructions.

Quick start:
```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py

# Frontend
cd frontend
npm install
npm run dev
```

## Making Changes

### Before You Start

1. Check existing issues and pull requests
2. Create an issue for major changes
3. Discuss your approach with maintainers

### Coding Standards

#### Python (Backend)

- Follow PEP 8 style guide
- Use type hints
- Write docstrings for functions/classes
- Keep functions small and focused
- Use meaningful variable names

Example:
```python
def calculate_sleep_duration(bed_time: datetime, wake_time: datetime) -> float:
    """
    Calculate sleep duration in hours.
    
    Args:
        bed_time: When the user went to bed
        wake_time: When the user woke up
    
    Returns:
        float: Duration in hours
    """
    duration = (wake_time - bed_time).total_seconds() / 3600
    return duration
```

#### TypeScript/React (Frontend)

- Use functional components with hooks
- Use TypeScript for type safety
- Follow React best practices
- Keep components small and reusable
- Use meaningful component and variable names

Example:
```typescript
interface SleepSessionProps {
  session: SleepSession
  onDelete: (id: number) => void
}

export function SleepSessionCard({ session, onDelete }: SleepSessionProps) {
  // Component implementation
}
```

### Testing

#### Backend Tests

Write tests for all new features:
```python
def test_create_sleep_session():
    """Test creating a new sleep session"""
    # Arrange
    session_data = {...}
    
    # Act
    response = client.post("/sleep", json=session_data)
    
    # Assert
    assert response.status_code == 201
```

Run tests:
```bash
cd backend
pytest -v
```

#### Frontend Tests

Write tests for components:
```typescript
describe('SleepSessionCard', () => {
  it('renders session data correctly', () => {
    // Test implementation
  })
})
```

Run tests:
```bash
cd frontend
npm test
```

### Committing Changes

#### Commit Message Format

Use conventional commits:
```
type(scope): subject

body (optional)

footer (optional)
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

Examples:
```
feat(backend): add sleep quality scoring algorithm

fix(frontend): correct date formatting in sleep log

docs: update setup instructions

test(backend): add tests for analytics module
```

### Pull Request Process

1. **Update your branch**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run tests**
   ```bash
   # Backend
   cd backend
   pytest -v
   
   # Frontend
   cd frontend
   npm test
   ```

3. **Check code quality**
   ```bash
   # Backend
   flake8 .
   black .
   
   # Frontend
   npm run lint
   ```

4. **Push changes**
   ```bash
   git push origin feature/your-feature-name
   ```

5. **Create Pull Request**
   - Go to GitHub
   - Click "New Pull Request"
   - Fill in the template
   - Link related issues

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] Added new tests
- [ ] Updated existing tests

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
```

## Areas for Contribution

### High Priority

- [ ] Add sleep goal setting feature
- [ ] Implement data export (CSV, PDF)
- [ ] Add email notifications for insights
- [ ] Create mobile app (React Native)
- [ ] Add social sharing features

### Medium Priority

- [ ] Improve UI/UX design
- [ ] Add more chart types
- [ ] Implement sleep calculator
- [ ] Add dark mode
- [ ] Improve accessibility

### Low Priority

- [ ] Add more tests
- [ ] Improve documentation
- [ ] Add internationalization
- [ ] Performance optimizations
- [ ] Code refactoring

### Good First Issues

Look for issues labeled `good-first-issue`:
- Fix typos in documentation
- Add missing type hints
- Improve error messages
- Add input validation
- Write tests for existing code

## Code Review Process

1. Maintainers review all PRs
2. Address feedback and comments
3. Make requested changes
4. Get approval from maintainer
5. PR will be merged

### Review Checklist

Reviewers will check:
- [ ] Code quality and style
- [ ] Test coverage
- [ ] Documentation
- [ ] Performance impact
- [ ] Security considerations
- [ ] Breaking changes

## Documentation

Update documentation for:
- New features
- API changes
- Configuration changes
- Breaking changes

Documentation locations:
- `README.md` - Main documentation
- `SETUP_GUIDE.md` - Setup instructions
- `DEPLOYMENT.md` - Deployment guide
- Inline code comments
- API docstrings

## Reporting Bugs

### Before Reporting

1. Check existing issues
2. Try latest version
3. Verify it's reproducible

### Bug Report Template

```markdown
**Describe the bug**
Clear description of the bug

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What you expected to happen

**Screenshots**
If applicable

**Environment**
- OS: [e.g., Windows 10]
- Browser: [e.g., Chrome 91]
- Version: [e.g., 1.0.0]

**Additional context**
Any other information
```

## Feature Requests

### Feature Request Template

```markdown
**Is your feature request related to a problem?**
Clear description of the problem

**Describe the solution you'd like**
What you want to happen

**Describe alternatives you've considered**
Other solutions you've thought about

**Additional context**
Mockups, examples, etc.
```

## Questions?

- Open an issue with `question` label
- Check existing documentation
- Review closed issues

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Credited in documentation

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.

---

**Thank you for contributing! 🎉**
