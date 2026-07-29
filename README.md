# Darts Simulator

A web-based darts throwing simulator that allows you to practice and analyze your aim with realistic precision calculations.

## Features

- **Interactive Dartboard**: Click-to-aim or preset target selection
- **Precision Control**: Adjust horizontal and vertical precision independently (0-100%)
- **Expected Value Calculation**: Real-time calculation of expected score using Quasi-Monte Carlo method
- **Throw Simulation**: Simulate individual throws with realistic gaussian distribution
- **Statistics Tracking**: Track last result, total score, throw count, and average score
- **Throw History**: View detailed history of all throws
- **Multi-language Support**: French and English interfaces with i18n support

## How It Works

The simulator uses a gaussian distribution to model throwing accuracy:
- **Precision 0%**: Maximum spread (covers entire dartboard)
- **Precision 100%**: Perfect accuracy (no spread)
- **Expected Value**: Calculated using Quasi-Monte Carlo method with Halton sequence for improved accuracy

## Live Demo

🚀 **Try it live**: [GitHub Pages](https://fathzer.github.io/darts-simulator/)

## Development

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server

### Running Locally

Since this is a static web application, you can run it in several ways:

#### Option 1: Using Python's built-in server
```bash
cd web
python -m http.server 8000
```
Then open http://localhost:8000 in your browser.

#### Option 2: Using Node.js http-server
```bash
npx http-server web
```

#### Option 3: Using VS Code Live Server
Install the "Live Server" extension and right-click on `index.html` to open with Live Server.

### Project Structure

```
darts-simulator/
├── web/
│   ├── index.html              # Main HTML file
│   ├── styles.css              # Application styles
│   └── js/
│       ├── main.js             # Application logic and UI handling
│       ├── dartboard-geometry.js   # Dartboard geometry calculations
│       ├── dartboard-renderer.js  # Canvas rendering
│       ├── throw-simulator.js     # Throw simulation and EV calculation
│       └── i18n.js             # Internationalization
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages deployment workflow
├── LICENSE                     # License file
└── README.md                   # This file
```

### Key Components

- **DartboardRenderer**: Handles canvas rendering of the dartboard and markers
- **ThrowSimulator**: Calculates throw impacts using gaussian distribution and expected values using Quasi-Monte Carlo
- **DartboardGeometry**: Provides dartboard specifications and point evaluation
- **App**: Main application controller managing UI state and user interactions

## Deployment

The application is automatically deployed to GitHub Pages using GitHub Actions. The workflow:
1. Triggers on push to main/master branch
2. Deploys the `web/` directory to GitHub Pages
3. Uses the latest GitHub Actions for Pages deployment

## License

This project is licensed under the terms specified in the [LICENSE](LICENSE) file.

## Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.
