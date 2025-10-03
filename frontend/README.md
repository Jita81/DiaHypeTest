# DiaHypeTest Frontend

React + TypeScript frontend for the DiaHypeTest Physical Activity Assessment application.

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # React components
│   │   ├── __tests__/      # Component tests
│   │   ├── ActivityForm.tsx
│   │   ├── Results.tsx
│   │   ├── Header.tsx
│   │   └── Guidelines.tsx
│   ├── services/           # API services
│   │   ├── __tests__/
│   │   └── api.ts
│   ├── styles/            # CSS stylesheets
│   │   ├── index.css
│   │   ├── App.css
│   │   ├── Form.css
│   │   ├── Results.css
│   │   ├── Header.css
│   │   └── Guidelines.css
│   ├── types/             # TypeScript types
│   │   └── activity.ts
│   ├── test/              # Test configuration
│   │   └── setup.ts
│   ├── App.tsx           # Main App component
│   └── main.tsx          # Application entry point
├── public/               # Static assets
├── index.html           # HTML template
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── vite.config.ts       # Vite configuration
├── .eslintrc.cjs        # ESLint configuration
└── README.md           # This file
```

## 🔧 Setup

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your API URL
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:3000`

## 📜 Available Scripts

### Development
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Testing
```bash
npm test             # Run tests
npm run test:coverage # Run tests with coverage
```

### Code Quality
```bash
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript compiler check
```

## 🎨 Components

### ActivityForm
Comprehensive form for collecting physical activity data.

**Features:**
- Real-time validation
- Accessible form controls
- Clear error messages
- Help text for each field
- Loading states

**Props:**
- `onComplete: (assessment: AssessmentResponse) => void`

### Results
Displays assessment results with visualizations.

**Features:**
- Risk level indicators
- Activity metrics breakdown
- Personalized recommendations
- Educational information

**Props:**
- `assessment: AssessmentResponse`
- `onReset: () => void`

### Header
Application header with branding.

### Guidelines
WHO physical activity guidelines display.

## 🎭 Styling

### CSS Architecture

- **Global styles**: `styles/index.css` - CSS variables, resets, utilities
- **Component styles**: Separate CSS file per component
- **Responsive design**: Mobile-first approach with media queries
- **Accessibility**: High contrast, focus indicators, WCAG compliant

### CSS Variables

Defined in `styles/index.css`:
```css
--color-primary: #2563eb;
--color-success: #10b981;
--color-danger: #ef4444;
--spacing-md: 1rem;
--radius-md: 0.5rem;
/* ... and many more */
```

### Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm test -- --watch

# Run specific test file
npm test -- ActivityForm.test.tsx
```

### Test Structure

- **Unit tests**: Component logic, utility functions
- **Integration tests**: Component interactions, API calls
- **Accessibility tests**: ARIA labels, keyboard navigation

### Testing Best Practices

- Test user behavior, not implementation
- Use Testing Library queries by priority (getByRole > getByLabelText > getByText)
- Mock API calls appropriately
- Test error states and edge cases

## 🎯 TypeScript

### Type Safety

All components use TypeScript with strict mode enabled:
```json
{
  "strict": true,
  "noUnusedLocals": true,
  "noUnusedParameters": true,
  "noFallthroughCasesInSwitch": true
}
```

### Custom Types

Defined in `src/types/activity.ts`:
- `PhysicalActivityInput`
- `ActivityMetrics`
- `DiabetesRiskAssessment`
- `AssessmentResponse`
- `FormErrors`

## 🔌 API Integration

### API Service

Located in `src/services/api.ts`:

```typescript
// Submit assessment
const result = await activityApi.assessActivity(data);

// Get guidelines
const guidelines = await activityApi.getGuidelines();

// Get risk info
const riskInfo = await activityApi.getRiskInfo();
```

### Error Handling

Custom `ApiError` class for consistent error handling:
```typescript
try {
  await activityApi.assessActivity(data);
} catch (error) {
  if (error instanceof ApiError) {
    // Handle API error
    console.error(error.message, error.statusCode);
  }
}
```

## ♿ Accessibility

### WCAG 2.1 Compliance

- **Perceivable**: High contrast ratios, clear visual hierarchy
- **Operable**: Full keyboard navigation, focus indicators
- **Understandable**: Clear labels, error messages, instructions
- **Robust**: Semantic HTML, ARIA attributes

### Keyboard Navigation

- `Tab`: Navigate between form fields
- `Enter`: Submit form
- `Space`: Toggle checkboxes
- `Escape`: Close modals (if applicable)

### Screen Reader Support

- Proper heading hierarchy
- ARIA labels for all interactive elements
- Form field descriptions with `aria-describedby`
- Error announcements with `role="alert"`

## 🚀 Building for Production

### Build Command
```bash
npm run build
```

### Output
Optimized files in `dist/` directory:
- Minified JavaScript
- Optimized CSS
- Compressed assets
- Source maps (optional)

### Performance Optimizations

- Code splitting
- Tree shaking
- Asset optimization
- Lazy loading (where applicable)
- Bundle analysis: `npm run build -- --analyze`

## 🔒 Security

- Input sanitization (automatic with React)
- XSS protection (React escapes by default)
- HTTPS in production
- Environment variable protection
- Dependency audits: `npm audit`

## 🎨 Design Tokens

Color palette, spacing, and other design tokens are defined as CSS variables for consistency and easy theming.

### Colors
- Primary: Blue (#2563eb)
- Success: Green (#10b981)
- Warning: Orange (#f59e0b)
- Danger: Red (#ef4444)

### Spacing Scale
- xs: 0.25rem (4px)
- sm: 0.5rem (8px)
- md: 1rem (16px)
- lg: 1.5rem (24px)
- xl: 2rem (32px)
- 2xl: 3rem (48px)

## 🐛 Debugging

### React Developer Tools
Install React DevTools browser extension for component inspection.

### Vite Debug
```bash
npm run dev -- --debug
```

### TypeScript Errors
```bash
npm run type-check
```

## 📦 Dependencies

### Core
- `react`: UI library
- `react-dom`: React DOM renderer
- `axios`: HTTP client
- `typescript`: Type checking

### Development
- `vite`: Build tool
- `vitest`: Testing framework
- `@testing-library/react`: React testing utilities
- `eslint`: Code linting

## 🤝 Contributing

1. Follow TypeScript strict mode
2. Write tests for new components
3. Ensure accessibility compliance
4. Update documentation
5. Run linter before committing

## 📚 Additional Resources

- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Vite Documentation](https://vitejs.dev/)
- [Testing Library Documentation](https://testing-library.com/)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
