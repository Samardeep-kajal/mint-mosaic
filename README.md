# Personal Finance Tracker

A comprehensive mobile finance tracking application built with Expo and React Native.

## Features

- 📊 **Dashboard** - Visual analytics with charts for income, expenses, and investments
- 💰 **Expense Tracking** - Track daily expenses with categories
- 💵 **Income Management** - Track multiple income sources with recurring options
- 📈 **Investment Portfolio** - Monitor SIPs, stocks, and mutual funds
- 🌓 **Dark/Light Mode** - Theme support
- 📱 **Beautiful UI** - Modern, clean interface with smooth animations

## Tech Stack

- **Expo** - React Native framework
- **TypeScript** - Type safety
- **Expo Router** - File-based navigation
- **Zustand** - State management
- **AsyncStorage** - Local data persistence
- **React Native Chart Kit** - Data visualization
- **Date-fns** - Date utilities

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- Expo CLI
- iOS Simulator or Android Emulator (or Expo Go app on your phone)

### Installation

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

2. Start the development server:
   \`\`\`bash
   npm start
   \`\`\`

3. Run on your preferred platform:
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your phone

## Project Structure

\`\`\`
src/
├── app/ # Expo Router screens
│ ├── (tabs)/ # Tab-based screens
│ │ ├── index.tsx # Dashboard
│ │ ├── expenses.tsx # Expenses screen
│ │ ├── income.tsx # Income screen
│ │ └── investments.tsx # Investments screen
│ └── \_layout.tsx # Root layout
├── components/ # Reusable components
├── constants/ # App constants and themes
├── services/ # Data services
├── store/ # Zustand stores
├── types/ # TypeScript types
└── utils/ # Utility functions
\`\`\`

## Future Enhancements

- PostgreSQL database integration
- Cloud sync
- Budget planning
- Reports and exports
- Notifications for recurring expenses

## License

MIT
Mint Mosaic is a React Native app built with Expo for tracking expenses, income, and investments. It helps users manage their finances, visualize spending habits, and monitor investment performance.
