# Jarkom Quiz Application

Interactive quiz application with 240 computer networking questions, built with Next.js 14, TypeScript, and SQLite (SQL.js). Fully client-side with no server required.

## Features

✅ **240 Questions** - Comprehensive computer networking quiz  
✅ **Multiple Choice** - 4-6 options per question (a-f)  
✅ **Free Navigation** - Jump to any question anytime  
✅ **Mark for Review** - Flag questions to revisit later  
✅ **Reveal Answers** - Check correctness while practicing  
✅ **Persistent State** - Your progress is automatically saved  
✅ **Retake Anytime** - Improve your score without starting over  
✅ **Static Export** - Deploy anywhere (Vercel, Netlify, GitHub Pages)

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **TailwindCSS** - Utility-first styling
- **SQL.js** - SQLite compiled to WebAssembly (client-side)
- **Zustand** - Lightweight state management
- **Better-SQLite3** - Database seeding (dev only)

## Project Structure

```
/
├── app/
│   ├── quiz/[id]/page.tsx    # Quiz question page
│   ├── result/page.tsx       # Results and review
│   ├── components/           # Reusable UI components
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Home page
├── lib/
│   ├── sql-loader.ts         # SQL.js initialization
│   ├── quiz.ts               # Database query helpers
│   └── store.ts              # Zustand state management
├── public/
│   ├── quiz.db               # SQLite database with questions
│   └── sql-wasm.wasm         # SQL.js WebAssembly binary
├── scripts/
│   └── seed-database.ts      # Generate quiz.db from txt files
├── question.txt              # Question source file
└── answer.txt                # Answer source file
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd jarkom-eas-interactive
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```
   
   This will automatically copy the SQL.js WASM file to the public directory.

3. **Generate the database** (first time only)
   ```bash
   npm run seed
   ```
   
   This parses `question.txt` and `answer.txt` and creates `public/quiz.db`.

4. **Start development server**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000) to view the app.

### Quick Setup (Alternative)

Run the setup script to automatically configure everything:

```bash
./setup.sh
npm run dev
```

## Common Issues & Solutions

### Error: "Z.Ja is not a function"

This means the SQL.js WASM file is missing or incorrect. Fix it:

```bash
cp node_modules/sql.js/dist/sql-wasm.wasm public/sql-wasm.wasm
```

Or run:
```bash
npm run postinstall
```

### Database not loading

Ensure the database file exists:

```bash
npm run seed
```

This will regenerate `public/quiz.db` from the source files.

### Prerequisites

- Node.js 18+ and npm/pnpm/yarn

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd jarkom-eas-interactive
```

2. **Install dependencies**

```bash
npm install
```

3. **Generate the database**

```bash
npm run seed
```

This will parse `question.txt` and `answer.txt` and create `public/quiz.db`.

4. **Download SQL.js WASM file**

```bash
# Download sql-wasm.wasm from sql.js releases
curl -L https://github.com/sql-js/sql.js/releases/download/v1.10.3/sql-wasm.wasm -o public/sql-wasm.wasm
```

5. **Run development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Building for Production

### Static Export for Vercel

```bash
npm run build
```

This creates an optimized static export in the `out/` directory.

### Deploy to Vercel

1. **Push to GitHub**

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Import to Vercel**

- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Vercel auto-detects Next.js configuration
- Click "Deploy"

The app will be deployed as a static site with all data running client-side.

### Alternative Deployment Options

- **Netlify**: Drag and drop the `out/` folder
- **GitHub Pages**: Push `out/` to `gh-pages` branch
- **Any static host**: Upload contents of `out/`

## Database Schema

### Question Table

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Primary key (question number) |
| questionText | TEXT | The question text |
| correctOptionId | TEXT | Reference to correct option |

### Option Table

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Primary key (questionId-label) |
| questionId | TEXT | Foreign key to Question |
| optionLabel | TEXT | a, b, c, d, e, or f |
| optionText | TEXT | Option content |
| isCorrect | INTEGER | 1 if correct, 0 otherwise |

## How It Works

### Client-Side SQLite

1. `sql-wasm.wasm` is loaded when the app starts
2. `quiz.db` is fetched and loaded into memory
3. All queries run entirely in the browser
4. No server or API calls required

### State Management

- **Zustand** stores user answers, marked questions, and revealed answers
- State persists in `localStorage`
- Automatically rehydrates on page reload

## Development

### Seeding the Database

If you modify `question.txt` or `answer.txt`:

```bash
npm run seed
```

This regenerates `public/quiz.db`.

### Question Format

**question.txt:**
```
Question 1
What is the question text?
Select one:
a. Option A
b. Option B
c. Option C
d. Option D
e. Option E
f. Option F
```

**answer.txt:**
```
**Question 1**
**b. Option B**
*(Explanation here)*
```

## License

This project is for educational purposes.

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

Built with ❤️ for Jarkom EAS Practice
