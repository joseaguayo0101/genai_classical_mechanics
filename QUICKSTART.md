# Quick Start Guide

## Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
cd /Users/joseaguayo/Local/AI/physics_web_app/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Step 2: Launch the Application
```bash
cd /Users/joseaguayo/Local/AI/physics_web_app
./start_app.sh
```

### Step 3: Explore!
The application will automatically open in your browser at `http://localhost:8080`

## What You Can Do

### Motion Module 🚀
- **Projectile Motion**: Launch a projectile and see its parabolic path
  - Adjust velocity: 5-50 m/s
  - Change angle: 0-90°
  - Modify gravity: 1-20 m/s²

- **Circular Motion**: Watch an object move in a circle
  - Set radius: 1-10 m
  - Control angular velocity: 0.1-5 rad/s
  - Toggle velocity and acceleration vectors

### Forces Module 💪
- **Newton's Second Law**: Apply forces and see acceleration
  - Adjust mass: 1-100 kg
  - Apply force: 0-200 N
  - Change force direction: 0-360°

- **Inclined Plane**: Will it slide?
  - Set plane angle: 0-90°
  - Adjust friction coefficients
  - See force components and motion prediction

- **Spring Oscillation**: Watch harmonic motion
  - Change spring constant: 1-50 N/m
  - Set initial displacement
  - Add damping to see energy loss

### Energy Module ⚡
- **Pendulum**: See energy transformation
  - Adjust length: 0.5-5 m
  - Set initial angle: 5-85°
  - Toggle air resistance
  - Watch KE ↔ PE conversion

- **Collisions**: Elastic vs Inelastic
  - Set masses for two objects
  - Define initial velocities
  - Choose collision type
  - See momentum and energy conservation

- **Work & Power**: Calculate from force
  - Apply force: 0-200 N
  - Set distance: 0-50 m
  - Adjust angle: 0-180°
  - Calculate time: 0.1-20 s

## Tips for Best Experience

✅ **DO:**
- Experiment with extreme values
- Compare different scenarios
- Read the formulas in each demo
- Watch both animations and graphs

❌ **DON'T:**
- Don't skip the sliders - they're interactive!
- Don't forget to click "Simulate" or "Start"
- Don't overlook the info displays

## Keyboard Shortcuts

- `Cmd + R`: Refresh page (resets all)
- `Cmd + +/-`: Zoom in/out
- `Cmd + W`: Close tab

## Need Help?

- Check the README.md for detailed information
- Look at browser console (Cmd+Option+I) for errors
- Make sure Flask server is running in terminal

## Stopping the Application

Press `CTRL+C` in the terminal where the server is running.

---

**Happy Learning! 🎓**

*"The best way to learn physics is to play with it!"*

