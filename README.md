# Optivio - Sistem Pendukung Keputusan (SPK)

Aplikasi Sistem Pendukung Keputusan modern berbasis web dengan metode SAW, Weighted Product (WP), dan SMART.

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **shadcn/ui** - Component library
- **Zustand** - State management
- **ApexCharts** - Data visualization
- **localStorage** - Data persistence
- **React Router** - Routing
- **Sonner** - Toast notifications
- **Framer Motion** - Animations
- **DnD Kit** - Drag and drop

## Features

### Dashboard
- Total projects count
- Total alternatives count
- Total criteria count
- Statistics charts
- Quick actions

### Project Management
- Create new project
- Edit project
- Delete project
- Duplicate project
- Export/Import JSON
- Export PDF
- Generate dummy data

### Criteria Management
- Add criteria
- Edit criteria
- Delete criteria
- Drag and drop reorder
- Benefit/Cost type
- Weight management

### Alternative Management
- Add alternatives
- Edit alternatives
- Delete alternatives

### Evaluation Matrix
- Editable spreadsheet-like table
- Real-time updates
- Auto-save to localStorage

### Calculation Methods
- **SAW** (Simple Additive Weighting)
- **Weighted Product** (WP)
- **SMART** (Simple Multi-Attribute Rating Technique)

### Results & Comparison
- Ranking visualization (bar chart)
- Radar chart comparison
- Multi-method comparison table
- Step-by-step calculation
- Weight simulation with real-time updates
- Weight distribution pie chart

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── Layout.tsx
│   │   └── Sidebar.tsx
│   └── ui/
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── select.tsx
│       ├── slider.tsx
│       ├── table.tsx
│       └── tabs.tsx
├── lib/
│   ├── calculations/
│   │   ├── index.ts
│   │   ├── saw.ts
│   │   ├── wp.ts
│   │   └── smart.ts
│   ├── dummyData.ts
│   ├── storage.ts
│   └── utils.ts
├── pages/
│   ├── Dashboard.tsx
│   ├── Projects.tsx
│   └── ProjectDetail.tsx
├── store/
│   └── index.ts
├── types/
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```

## Usage

1. **Create a Project**: Click "New Project" to start a new decision project
2. **Add Criteria**: Define your evaluation criteria with weights and types (benefit/cost)
3. **Add Alternatives**: Add the options you want to evaluate
4. **Fill the Matrix**: Enter scores for each alternative against each criterion
5. **View Results**: See rankings from all three methods, compare them, and simulate weight changes

## License

MIT
