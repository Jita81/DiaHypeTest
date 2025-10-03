# Contributing to DiaHypeTest

First off, thank you for considering contributing to DiaHypeTest! It's people like you that make this tool better for everyone.

## 🎯 Ways to Contribute

- 🐛 **Report bugs** and issues
- 💡 **Suggest new features** or enhancements
- 📝 **Improve documentation**
- 🧪 **Write tests** to increase coverage
- 💻 **Submit code** contributions
- 🎨 **Improve UI/UX** design
- ♿ **Enhance accessibility** features
- 🌍 **Add translations** (future feature)

## 🚀 Getting Started

### 1. Fork the Repository

Click the "Fork" button at the top right of the repository page.

### 2. Clone Your Fork

```bash
git clone https://github.com/YOUR_USERNAME/diahypetest.git
cd diahypetest
```

### 3. Set Up Development Environment

Follow the setup instructions in the main [README.md](README.md).

### 4. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

Branch naming conventions:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation changes
- `test/` - Test additions or modifications
- `refactor/` - Code refactoring

## 📋 Development Guidelines

### Code Style

#### Backend (Python)
- Follow [PEP 8](https://pep8.org/) style guide
- Use type hints for all function parameters and return values
- Write docstrings for all public functions and classes
- Maximum line length: 100 characters
- Use meaningful variable and function names

```python
def calculate_met_minutes(
    activity_minutes: int,
    met_value: float
) -> float:
    """
    Calculate MET-minutes for an activity.
    
    Args:
        activity_minutes: Duration of activity in minutes
        met_value: MET value for the activity type
        
    Returns:
        Total MET-minutes as float
    """
    return activity_minutes * met_value
```

#### Frontend (TypeScript)
- Follow [Airbnb React/JSX Style Guide](https://github.com/airbnb/javascript/tree/master/react)
- Use TypeScript strict mode
- Prefer functional components with hooks
- Use meaningful component and variable names
- Maximum line length: 100 characters

```typescript
interface ActivityFormProps {
  onComplete: (assessment: AssessmentResponse) => void;
}

const ActivityForm = ({ onComplete }: ActivityFormProps) => {
  // Component implementation
};
```

### Testing Requirements

#### Backend Tests
- Write unit tests for all new functions
- Write integration tests for API endpoints
- Aim for 90%+ code coverage
- Test edge cases and error conditions

```python
def test_calculate_high_activity():
    """Test calculation for high activity level."""
    input_data = PhysicalActivityInput(...)
    result = ActivityCalculator.calculate_metrics(input_data)
    assert result.activity_level == ActivityLevel.HIGH
```

#### Frontend Tests
- Write tests for all new components
- Test user interactions
- Test accessibility features
- Test error states

```typescript
it('validates form inputs', async () => {
  const user = userEvent.setup();
  render(<ActivityForm onComplete={mockFn} />);
  
  // Test validation logic
});
```

### Accessibility

All contributions must maintain or improve accessibility:
- Use semantic HTML
- Include ARIA labels where needed
- Ensure keyboard navigation works
- Test with screen readers
- Maintain color contrast ratios (WCAG AA)
- Add focus indicators

### Documentation

- Update README.md if adding new features
- Add inline comments for complex logic
- Update API documentation for new endpoints
- Include JSDoc/docstrings for new functions

## 🔄 Pull Request Process

### 1. Before Submitting

✅ **Checklist:**
- [ ] Code follows project style guidelines
- [ ] All tests pass locally
- [ ] New tests added for new features
- [ ] Documentation updated
- [ ] Commit messages follow convention
- [ ] No console.log or debug statements
- [ ] Branch is up to date with main

### 2. Run Tests

```bash
# Backend
cd backend
pytest

# Frontend
cd frontend
npm test
```

### 3. Commit Your Changes

Use [Conventional Commits](https://www.conventionalcommits.org/):

```bash
# Format: <type>(<scope>): <subject>

git commit -m "feat(activity): add walking distance tracking"
git commit -m "fix(form): resolve validation error message"
git commit -m "docs(readme): update installation instructions"
git commit -m "test(calculator): add edge case tests"
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Test additions/modifications
- `chore`: Maintenance tasks

### 4. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 5. Create Pull Request

1. Go to the original repository
2. Click "New Pull Request"
3. Select your fork and branch
4. Fill out the PR template:
   - **Title**: Clear, concise description
   - **Description**: What changes were made and why
   - **Testing**: How to test the changes
   - **Screenshots**: For UI changes
   - **Related Issues**: Link related issues

### 6. Code Review

- Respond to feedback promptly
- Make requested changes
- Push additional commits to the same branch
- Request re-review when ready

## 🐛 Bug Reports

### Before Submitting

- Check existing issues to avoid duplicates
- Verify the bug in the latest version
- Collect relevant information

### Bug Report Template

```markdown
**Description**
A clear description of the bug.

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen.

**Actual Behavior**
What actually happens.

**Screenshots**
If applicable, add screenshots.

**Environment**
- OS: [e.g., Windows 10, macOS 12]
- Browser: [e.g., Chrome 120, Firefox 121]
- Version: [e.g., v1.0.0]

**Additional Context**
Any other relevant information.
```

## 💡 Feature Requests

### Feature Request Template

```markdown
**Problem Statement**
Describe the problem this feature would solve.

**Proposed Solution**
Describe your proposed solution.

**Alternatives Considered**
Describe alternative solutions you've considered.

**Additional Context**
Any other context, mockups, or examples.
```

## 📝 Code of Conduct

### Our Pledge

We pledge to make participation in our project a harassment-free experience for everyone, regardless of:
- Age
- Body size
- Disability
- Ethnicity
- Gender identity and expression
- Level of experience
- Nationality
- Personal appearance
- Race
- Religion
- Sexual identity and orientation

### Our Standards

**Positive behavior:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards others

**Unacceptable behavior:**
- Trolling, insulting/derogatory comments
- Public or private harassment
- Publishing others' private information
- Other conduct which could reasonably be considered inappropriate

### Enforcement

Instances of abusive, harassing, or otherwise unacceptable behavior may be reported by contacting the project team. All complaints will be reviewed and investigated promptly and fairly.

## ❓ Questions?

Feel free to:
- Open an issue with the `question` label
- Start a discussion in GitHub Discussions
- Contact the maintainers

## 🙏 Recognition

Contributors will be recognized in:
- Project README
- Release notes
- Contributors page

Thank you for contributing to DiaHypeTest! 🎉
