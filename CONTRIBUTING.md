# Contributing Guide

Thank you for contributing to the Satellite Damage Assessment project!

## Table of Contents

- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Code Style](#code-style)
- [Making Changes](#making-changes)
- [Pull Request Process](#pull-request-process)
- [Project Architecture](#project-architecture)

## Getting Started

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/CNN_Project.git
   cd CNN_Project
   ```
3. Add upstream remote:
   ```bash
   git remote add upstream https://github.com/ORIGINAL/CNN_Project.git
   ```

## Development Setup

### Prerequisites

- Node.js 18+
- Python 3.10+
- Git

### Frontend Setup

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\activate

# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start server
python run.py
```

### Environment Variables

**Frontend (`.env`):**
```env
VITE_API_URL=http://localhost:9000
VITE_USE_MOCK_API=false
```

**Backend (`backend/.env`):**
```env
MODEL_PATH=models/damage_model.pth
USE_GPU=false
```

## Code Style

### JavaScript/React

- Use functional components with hooks
- Use arrow functions
- Destructure props
- PascalCase for components, camelCase for functions

```javascript
// Good
export default function MyComponent({ title, onSubmit }) {
  const handleClick = () => {
    onSubmit(data);
  };
  
  return <button onClick={handleClick}>{title}</button>;
}
```

### Python/FastAPI

- Follow PEP 8
- Use type hints
- Use async/await for async operations
- snake_case for functions and variables, PascalCase for classes

```python
# Good
async def analyze_images(
    before_image: UploadFile,
    after_image: UploadFile
) -> AnalysisResponse:
    result = await service.process(before_image, after_image)
    return result
```

### CSS/Tailwind

- Use Tailwind utility classes
- Custom CSS in `src/index.css`
- Use CSS variables for colors

```jsx
// Good
<div className="flex items-center gap-4 p-4 glass rounded-xl">
```

## Making Changes

### Branch Naming

```
feature/add-new-component
bugfix/fix-upload-error
docs/update-readme
refactor/improve-api-client
```

### Commit Messages

Follow conventional commits:

```
feat: add image compression before upload
fix: resolve CORS error on production
docs: update API documentation
refactor: simplify analysis service
test: add unit tests for hooks
chore: update dependencies
```

### Workflow

1. Create a branch from `main`:
   ```bash
   git checkout -b feature/your-feature
   ```

2. Make changes and commit:
   ```bash
   git add .
   git commit -m "feat: add your feature"
   ```

3. Keep your branch updated:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

4. Push to your fork:
   ```bash
   git push origin feature/your-feature
   ```

5. Open a Pull Request

## Pull Request Process

### Before Submitting

- [ ] Code compiles without errors
- [ ] Frontend linting passes (`npm run lint`)
- [ ] All existing tests pass
- [ ] New features include tests (if applicable)
- [ ] Documentation is updated

### PR Description Template

```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation
- [ ] Refactoring
- [ ] Breaking change

## How to Test
Steps to test the changes.

## Screenshots (if applicable)
Add screenshots here.

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-reviewed the code
- [ ] Documentation updated
- [ ] Tests added/updated
```

### Review Process

1. Automated checks run
2. Maintainer reviews code
3. Address feedback if any
4. Approved and merged

## Project Architecture

### Frontend (React)

```
src/
├── components/     # UI components
├── hooks/          # Custom React hooks
├── services/       # API communication
├── config/         # Configuration
├── App.jsx         # Main component
└── index.css       # Styles
```

**Key Concepts:**
- `useAnalysis` hook manages analysis state
- Services handle API calls
- Components are presentation-focused

### Backend (FastAPI)

```
backend/
├── app/
│   ├── api/routes/  # HTTP endpoints
│   ├── core/        # Configuration
│   ├── models/      # Pydantic schemas
│   └── services/    # Business logic
└── run.py           # Entry point
```

**Key Concepts:**
- Routes define API endpoints
- Services contain business logic
- Schemas validate data
- Config manages settings

### Data Flow

```
User Upload
    ↓
React Component
    ↓
useAnalysis Hook
    ↓
API Service
    ↓
FastAPI Endpoint
    ↓
Analysis Service
    ↓
ML Model (if loaded)
    ↓
Response ← ← ← ←
```

## Adding Features

### Adding a New Component

1. Create in `src/components/NewComponent.jsx`
2. Add styles if needed
3. Import and use in parent
4. Document props

### Adding a New API Endpoint

1. Create route in `backend/app/api/routes/`
2. Add service method if needed
3. Register router in `backend/app/api/__init__.py`
4. Add to frontend config
5. Add service method
6. Update documentation

### Adding a New Hook

1. Create in `src/hooks/useNewHook.js`
2. Export from `src/hooks/index.js`
3. Document usage

## Questions?

Open an issue for:
- Bug reports
- Feature requests
- Questions
- Help wanted

Thank you for contributing! 🎉
