# Sleep Assessment Frontend

Modern React-based frontend for the Sleep Assessment application.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests
- `npm run lint` - Run ESLint

## Environment Variables

Create `.env.local` file:

```env
VITE_API_URL=http://localhost:8000
```

## Project Structure

```
src/
├── api/              # API client functions
├── components/       # Reusable components
├── contexts/         # React contexts (Auth, etc.)
├── pages/            # Page components
├── App.tsx           # Main app component
├── main.tsx          # Entry point
└── index.css         # Global styles
```

## Features

- User authentication
- Sleep session logging
- Data visualization with charts
- Health insights dashboard
- Responsive design
- TypeScript for type safety

## Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm test -- --watch
```

## Building for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

## Styling

Custom CSS with CSS variables for theming. See `index.css` for variable definitions.

To customize colors, update CSS variables in `index.css`:

```css
:root {
  --primary-color: #6366f1;
  --secondary-color: #8b5cf6;
  /* etc. */
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Accessibility

- Semantic HTML
- ARIA labels where needed
- Keyboard navigation support
- Screen reader friendly
