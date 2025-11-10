# Physics Education Web Application

An interactive browser-based physics education application that provides visual demonstrations of fundamental physics concepts including motion, forces, and energy. Built with Python Flask backend and vanilla JavaScript frontend.

![Physics Education App](https://img.shields.io/badge/Physics-Education-blue)
![Python](https://img.shields.io/badge/Python-3.8+-green)
![Flask](https://img.shields.io/badge/Flask-3.0-red)

## Features

### 🚀 Motion Module
- **Projectile Motion**: Launch objects at different angles and velocities
- **Accelerated Motion**: Visualize constant acceleration effects
- **Circular Motion**: Explore centripetal acceleration and angular velocity
- **Uniform Motion**: Understand constant velocity motion

### 💪 Forces Module
- **Newton's Second Law (F = ma)**: Calculate net forces and acceleration
- **Inclined Plane**: Analyze forces on slopes with friction
- **Spring Forces (Hooke's Law)**: Observe harmonic oscillation and energy transfer

### ⚡ Energy Module
- **Pendulum**: Demonstrate energy conservation with kinetic and potential energy
- **Collisions**: Compare elastic and inelastic collisions
- **Work & Power**: Calculate work done and power from force and displacement

## Technology Stack

**Backend:**
- Python 3.8+
- Flask 3.0 (Web framework)
- NumPy (Physics calculations)
- SciPy (Advanced calculations)
- Flask-CORS (Cross-origin support)

**Frontend:**
- HTML5 & CSS3
- Vanilla JavaScript (ES6+)
- Plotly.js (Interactive graphs)
- HTML5 Canvas (Animations)

## Installation

### Prerequisites
- Python 3.8 or higher
- macOS (tested on macOS 11+)
- Modern web browser (Chrome, Safari, Firefox, or Edge)

### Setup Instructions

1. **Clone or navigate to the project directory:**
```bash
cd /Users/joseaguayo/Local/AI/physics_web_app
```

2. **Set up Python virtual environment:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
```

3. **Install Python dependencies:**
```bash
pip install -r requirements.txt
```

4. **Verify installation:**
```bash
pip list
```

You should see Flask, NumPy, SciPy, and Flask-CORS installed.

## Running the Application

### Quick Start (Recommended)

Use the startup script for easy launch:

```bash
./start_app.sh
```

This will:
- Activate the virtual environment
- Start the Flask server
- Automatically open your browser to the application

### Manual Start

If you prefer to start manually:

```bash
cd backend
source venv/bin/activate
python app.py
```

Then open your browser and navigate to:
```
http://localhost:8080
```

### Stopping the Server

Press `CTRL+C` in the terminal to stop the Flask server.

## Usage Guide

### Navigation
- Use the top navigation bar to switch between Home, Motion, Forces, and Energy modules
- Click on module cards on the home page to explore specific topics

### Interacting with Demonstrations

1. **Select a Demonstration**: Click on the demo buttons at the top of each module page
2. **Adjust Parameters**: Use sliders to change values (velocity, mass, angle, etc.)
3. **Run Simulation**: Click "Simulate" or "Start" to see the visualization
4. **Observe Results**: 
   - Watch canvas animations
   - View interactive Plotly graphs
   - Read calculated values in the info display
5. **Reset**: Click "Reset" or "Stop" to clear and try new parameters

### Tips
- Hover over controls to see their current values
- Experiment with extreme values to understand physical limits
- Compare different scenarios by running multiple simulations
- Pay attention to the formulas displayed in each demonstration

## Project Structure

```
physics_web_app/
├── backend/
│   ├── app.py                      # Main Flask application
│   ├── requirements.txt            # Python dependencies
│   ├── routes/
│   │   ├── motion.py              # Motion API endpoints
│   │   ├── forces.py              # Forces API endpoints
│   │   └── energy.py              # Energy API endpoints
│   └── physics/
│       └── calculations.py        # Core physics calculations
│
├── frontend/
│   ├── index.html                 # Home page
│   ├── pages/
│   │   ├── motion.html           # Motion module page
│   │   ├── forces.html           # Forces module page
│   │   └── energy.html           # Energy module page
│   ├── css/
│   │   ├── main.css              # Global styles
│   │   ├── home.css              # Home page styles
│   │   └── modules.css           # Module page styles
│   └── js/
│       ├── api.js                # API communication
│       ├── visualizations/
│       │   └── canvas.js         # Canvas rendering utilities
│       └── modules/
│           ├── motion.js         # Motion module logic
│           ├── forces.js         # Forces module logic
│           └── energy.js         # Energy module logic
│
├── start_app.sh                   # Startup script
└── README.md                      # This file
```

## API Endpoints

### Motion Module
- `POST /api/motion/uniform` - Calculate uniform motion
- `POST /api/motion/accelerated` - Calculate accelerated motion
- `POST /api/motion/projectile` - Calculate projectile motion
- `POST /api/motion/circular` - Calculate circular motion

### Forces Module
- `POST /api/forces/net-force` - Calculate net force from multiple forces
- `POST /api/forces/acceleration` - Calculate acceleration (F = ma)
- `POST /api/forces/inclined-plane` - Calculate forces on inclined plane
- `POST /api/forces/spring` - Calculate spring oscillation

### Energy Module
- `POST /api/energy/kinetic` - Calculate kinetic energy
- `POST /api/energy/potential` - Calculate potential energy
- `POST /api/energy/pendulum` - Calculate pendulum with energy conservation
- `POST /api/energy/collision` - Calculate collision results
- `POST /api/energy/work-power` - Calculate work and power

## Physics Formulas Reference

### Motion
- Uniform Motion: `x = x₀ + vt`
- Accelerated Motion: `x = x₀ + v₀t + ½at²`, `v = v₀ + at`
- Projectile Motion: `x = v₀cos(θ)t`, `y = v₀sin(θ)t - ½gt²`
- Circular Motion: `v = rω`, `aᶜ = v²/r = rω²`

### Forces
- Newton's Second Law: `F = ma`
- Inclined Plane: `N = mgcos(θ)`, `F∥ = mgsin(θ)`
- Friction: `f = μN`
- Hooke's Law: `F = -kx`

### Energy
- Kinetic Energy: `KE = ½mv²`
- Potential Energy: `PE = mgh`
- Conservation: `E₀ = Eₓ` (ideal systems)
- Work: `W = F·d·cos(θ)`
- Power: `P = W/t`

## Troubleshooting

### Server won't start
- Ensure Python 3.8+ is installed: `python3 --version`
- Verify virtual environment is activated: you should see `(venv)` in your terminal
- Check if port 5000 is available: `lsof -i :5000`

### Browser can't connect
- Ensure the Flask server is running (check terminal for "Running on http://localhost:5000")
- Try accessing `http://127.0.0.1:5000` instead
- Check browser console for errors (F12 or Cmd+Option+I)

### Visualizations not showing
- Ensure JavaScript is enabled in your browser
- Check browser console for errors
- Verify Plotly.js is loading (check Network tab in developer tools)

### Calculations seem incorrect
- Verify input values are within reasonable ranges
- Check that units are correctly interpreted (SI units: meters, kg, seconds)
- Review the formulas in the info boxes

## Educational Context

This application is designed for:
- **High school students** learning introductory physics
- **Undergraduate students** reviewing fundamental concepts
- **Teachers** demonstrating physics principles in class
- **Self-learners** exploring physics interactively

### Learning Objectives
- Understand relationships between physical quantities
- Visualize abstract physics concepts
- Experiment with parameter changes and observe effects
- Develop intuition for physics problems

## Browser Compatibility

Tested and optimized for:
- ✅ Safari (macOS native)
- ✅ Google Chrome
- ✅ Firefox
- ✅ Microsoft Edge

Minimum requirements:
- HTML5 Canvas support
- ES6+ JavaScript
- CSS3 animations
- Fetch API

## Future Enhancements

Potential additions:
- [ ] 3D visualizations using Three.js
- [ ] User accounts and progress tracking
- [ ] Quiz mode with questions
- [ ] Export simulation data to CSV
- [ ] Dark mode toggle
- [ ] Mobile/tablet responsive design
- [ ] More physics modules (thermodynamics, waves, optics)
- [ ] Multi-language support

## Contributing

This is an educational project. Suggestions for improvements:
- Additional physics demonstrations
- Enhanced visualizations
- Better explanations and tutorials
- Bug fixes and optimizations

## License

This project is created for educational purposes.

## Credits

- **Physics Calculations**: NumPy and SciPy libraries
- **Graphing**: Plotly.js
- **Web Framework**: Flask
- **Icons**: Unicode emojis

## Support

For issues or questions:
1. Check the Troubleshooting section
2. Review browser console for errors
3. Verify all dependencies are installed correctly

## Version History

- **v1.0** (2025) - Initial release
  - Motion, Forces, and Energy modules
  - Canvas animations and Plotly graphs
  - Interactive controls and real-time calculations

---

**Built with ❤️ for Physics Education**

*"Physics is not just equations; it's understanding the universe through visualization and experimentation."*

