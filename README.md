# TV App Automation Testing

## Prerequisites
- Node.js 16 or higher
- npm

## Installation

1. **Install dependencies:**
```bash
npm install
npx playwright install

```

## Running Tests
```bash
BASE_URL=https://your-url.com npm test

# Run with browser visible
BASE_URL=https://your-url.com npx playwright test --headed

# Run specific test file
BASE_URL=https://your-url.com npx playwright test tests/miAppTV.spec.js

# View HTML report
npx playwright show-report test-results/html

```

## Running Tests

Remove apps from favorites

Navigate to Apps menu

Add apps to favorites

Skip protected apps automatically