/**
 * Motion Module - JavaScript Controller
 */

// Demo switching functionality
document.addEventListener('DOMContentLoaded', () => {
    const demoBtns = document.querySelectorAll('.demo-btn');
    const demoContents = document.querySelectorAll('.demo-content');
    
    demoBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const demoName = btn.dataset.demo;
            
            // Update button states
            demoBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update content visibility
            demoContents.forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${demoName}-demo`).classList.add('active');
        });
    });
    
    // Initialize all demonstrations
    initProjectileMotion();
    initAcceleratedMotion();
    initCircularMotion();
    initUniformMotion();
});

// ==================== PROJECTILE MOTION ====================
function initProjectileMotion() {
    updateSliderValue('proj-velocity', 'proj-velocity-val', '');
    updateSliderValue('proj-angle', 'proj-angle-val', '');
    updateSliderValue('proj-gravity', 'proj-gravity-val', '');
    
    let animationId = null;
    let trajectoryData = null;
    
    document.getElementById('proj-simulate').addEventListener('click', async () => {
        const v0 = parseFloat(document.getElementById('proj-velocity').value);
        const angle = parseFloat(document.getElementById('proj-angle').value);
        const gravity = parseFloat(document.getElementById('proj-gravity').value);
        
        try {
            trajectoryData = await PhysicsAPI.projectileMotion(v0, angle, gravity);
            
            // Update info display
            document.getElementById('proj-max-height').textContent = formatNumber(trajectoryData.max_height);
            document.getElementById('proj-range').textContent = formatNumber(trajectoryData.range);
            document.getElementById('proj-time').textContent = formatNumber(trajectoryData.time_flight);
            
            // Plot trajectory
            GraphPlotter.plotTrajectory('proj-graph', trajectoryData.x, trajectoryData.y, '🚀 Rocket Launch Trajectory');
            
            // Auto-animate immediately
            animateProjectile(trajectoryData);
        } catch (error) {
            console.error('Error calculating projectile motion:', error);
            alert('Error calculating projectile motion. Please try again.');
        }
    });
    
    document.getElementById('proj-reset').addEventListener('click', () => {
        if (animationId) cancelAnimationFrame(animationId);
        const canvas = new CanvasRenderer('proj-canvas');
        canvas.clear();
        document.getElementById('proj-max-height').textContent = '--';
        document.getElementById('proj-range').textContent = '--';
        document.getElementById('proj-time').textContent = '--';
    });
    
    function animateProjectile(data) {
        if (animationId) cancelAnimationFrame(animationId);
        
        const canvas = new CanvasRenderer('proj-canvas');
        const scaleX = (canvas.width - 100) / Math.max(...data.x);
        const scaleY = (canvas.height - 100) / Math.max(...data.y);
        const scale = Math.min(scaleX, scaleY);
        
        let frameIndex = 0;
        const trajectory = [];
        
        function animate() {
            canvas.clear();
            canvas.drawAxes(50, canvas.height - 50);
            
            if (frameIndex < data.x.length) {
                const x = 50 + data.x[frameIndex] * scale;
                const y = canvas.height - 50 - data.y[frameIndex] * scale;
                
                trajectory.push({ x, y });
                
                // Draw trajectory trail
                canvas.drawTrajectory(trajectory, '#f39c12', 3);
                
                // Calculate rocket angle based on velocity
                const vx_val = data.vx[frameIndex];
                const vy_val = data.vy[frameIndex];
                const rocketAngle = Math.atan2(-vy_val, vx_val);
                
                // Draw rocket
                canvas.drawRocket(x, y, rocketAngle, 15, true);
                
                // Draw velocity vector
                const vx = data.vx[frameIndex] * scale * 0.1;
                const vy = -data.vy[frameIndex] * scale * 0.1;
                canvas.drawVector(x, y, vx, vy, '#10b981', 'v');
                
                frameIndex += 2;
                animationId = requestAnimationFrame(animate);
            }
        }
        
        animate();
    }
}

// ==================== ACCELERATED MOTION ====================
function initAcceleratedMotion() {
    updateSliderValue('accel-v0', 'accel-v0-val', '');
    updateSliderValue('accel-a', 'accel-a-val', '');
    updateSliderValue('accel-time', 'accel-time-val', '');
    
    let animationId = null;
    
    document.getElementById('accel-simulate').addEventListener('click', async () => {
        const v0 = parseFloat(document.getElementById('accel-v0').value);
        const acceleration = parseFloat(document.getElementById('accel-a').value);
        const time_max = parseFloat(document.getElementById('accel-time').value);
        
        try {
            const data = await PhysicsAPI.acceleratedMotion(v0, acceleration, time_max);
            
            // Plot graphs
            const traces = [
                {
                    x: data.time,
                    y: data.position,
                    type: 'scatter',
                    mode: 'lines',
                    name: 'Position',
                    line: { color: '#2563eb', width: 3 }
                },
                {
                    x: data.time,
                    y: data.velocity,
                    type: 'scatter',
                    mode: 'lines',
                    name: 'Velocity',
                    yaxis: 'y2',
                    line: { color: '#10b981', width: 3 }
                }
            ];
            
            const layout = {
                title: 'Accelerated Motion',
                xaxis: { title: 'Time (s)' },
                yaxis: { title: 'Position (m)' },
                yaxis2: {
                    title: 'Velocity (m/s)',
                    overlaying: 'y',
                    side: 'right'
                }
            };
            
            Plotly.newPlot('accel-graph', traces, layout, { responsive: true });
            
            // Animate
            animateAccelerated(data);
        } catch (error) {
            console.error('Error calculating accelerated motion:', error);
            alert('Error calculating accelerated motion. Please try again.');
        }
    });
    
    document.getElementById('accel-reset').addEventListener('click', () => {
        if (animationId) cancelAnimationFrame(animationId);
        const canvas = new CanvasRenderer('accel-canvas');
        canvas.clear();
    });
    
    function animateAccelerated(data) {
        if (animationId) cancelAnimationFrame(animationId);
        
        const canvas = new CanvasRenderer('accel-canvas');
        const maxPos = Math.max(...data.position.map(Math.abs));
        const scale = (canvas.width - 100) / maxPos;
        
        let frameIndex = 0;
        const trail = [];
        
        function animate() {
            canvas.clear();
            canvas.drawAxes(50, canvas.height / 2);
            
            if (frameIndex < data.position.length) {
                const x = 50 + data.position[frameIndex] * scale;
                const y = canvas.height / 2;
                
                trail.push({ x, y });
                
                // Draw trail
                trail.forEach(point => {
                    canvas.drawCircle(point.x, point.y, 2, '#64748b', '#64748b');
                });
                
                // Draw object
                canvas.drawCircle(x, y, 12, '#2563eb', '#1e40af');
                
                // Draw velocity vector
                const v = data.velocity[frameIndex];
                canvas.drawVector(x, y, v * 2, 0, '#10b981', 'v');
                
                // Draw info
                canvas.drawText(`t = ${formatNumber(data.time[frameIndex])} s`, 10, 20);
                canvas.drawText(`x = ${formatNumber(data.position[frameIndex])} m`, 10, 40);
                canvas.drawText(`v = ${formatNumber(v)} m/s`, 10, 60);
                
                frameIndex += 3;
                animationId = requestAnimationFrame(animate);
            }
        }
        
        animate();
    }
}

// ==================== CIRCULAR MOTION ====================
function initCircularMotion() {
    updateSliderValue('circ-radius', 'circ-radius-val', '');
    updateSliderValue('circ-omega', 'circ-omega-val', '');
    
    let animationId = null;
    let isRunning = false;
    
    document.getElementById('circ-start').addEventListener('click', async () => {
        if (isRunning) return;
        
        const radius = parseFloat(document.getElementById('circ-radius').value);
        const omega = parseFloat(document.getElementById('circ-omega').value);
        const time_max = 20;
        
        try {
            const data = await PhysicsAPI.circularMotion(radius, omega, time_max);
            
            // Update info
            document.getElementById('circ-v-tang').textContent = formatNumber(data.tangential_velocity);
            document.getElementById('circ-a-cent').textContent = formatNumber(data.centripetal_acceleration);
            document.getElementById('circ-period').textContent = formatNumber(2 * Math.PI / omega);
            
            isRunning = true;
            animateCircular(data);
        } catch (error) {
            console.error('Error calculating circular motion:', error);
            alert('Error calculating circular motion. Please try again.');
        }
    });
    
    document.getElementById('circ-stop').addEventListener('click', () => {
        isRunning = false;
        if (animationId) cancelAnimationFrame(animationId);
    });
    
    function animateCircular(data) {
        const canvas = new CanvasRenderer('circ-canvas');
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const scale = Math.min(canvas.width, canvas.height) / 2 - 100;
        
        let frameIndex = 0;
        const showVelocity = document.getElementById('circ-show-velocity');
        const showAcceleration = document.getElementById('circ-show-acceleration');
        
        function animate() {
            if (!isRunning) return;
            
            canvas.clear();
            
            // Draw circular path
            canvas.ctx.strokeStyle = '#e2e8f0';
            canvas.ctx.lineWidth = 2;
            canvas.ctx.setLineDash([5, 5]);
            canvas.ctx.beginPath();
            canvas.ctx.arc(centerX, centerY, scale, 0, 2 * Math.PI);
            canvas.ctx.stroke();
            canvas.ctx.setLineDash([]);
            
            // Draw center
            canvas.drawCircle(centerX, centerY, 5, '#64748b', '#64748b');
            
            // Draw object
            const x = centerX + data.x[frameIndex] * scale / Math.max(...data.x.map(Math.abs));
            const y = centerY - data.y[frameIndex] * scale / Math.max(...data.y.map(Math.abs));
            canvas.drawCircle(x, y, 12, '#2563eb', '#1e40af');
            
            // Draw velocity vector
            if (showVelocity.checked) {
                const vx = data.vx[frameIndex] * 20;
                const vy = -data.vy[frameIndex] * 20;
                canvas.drawVector(x, y, vx, vy, '#10b981', 'v');
            }
            
            // Draw acceleration vector
            if (showAcceleration.checked) {
                const ax = data.ax[frameIndex] * 3;
                const ay = -data.ay[frameIndex] * 3;
                canvas.drawVector(x, y, ax, ay, '#ef4444', 'a');
            }
            
            // Draw info
            canvas.drawText(`t = ${formatNumber(data.time[frameIndex])} s`, 10, 20);
            
            frameIndex = (frameIndex + 1) % data.x.length;
            animationId = requestAnimationFrame(animate);
        }
        
        animate();
    }
}

// ==================== UNIFORM MOTION ====================
function initUniformMotion() {
    updateSliderValue('uniform-velocity', 'uniform-velocity-val', '');
    updateSliderValue('uniform-time', 'uniform-time-val', '');
    
    let animationId = null;
    
    document.getElementById('uniform-simulate').addEventListener('click', async () => {
        const velocity = parseFloat(document.getElementById('uniform-velocity').value);
        const time_max = parseFloat(document.getElementById('uniform-time').value);
        
        try {
            const data = await PhysicsAPI.uniformMotion(velocity, time_max);
            
            // Plot position vs time
            GraphPlotter.plotLine('uniform-graph', data.time, data.position, 
                'Position vs Time', 'Time (s)', 'Position (m)', '#2563eb');
            
            // Animate
            animateUniform(data);
        } catch (error) {
            console.error('Error calculating uniform motion:', error);
            alert('Error calculating uniform motion. Please try again.');
        }
    });
    
    document.getElementById('uniform-reset').addEventListener('click', () => {
        if (animationId) cancelAnimationFrame(animationId);
        const canvas = new CanvasRenderer('uniform-canvas');
        canvas.clear();
    });
    
    function animateUniform(data) {
        if (animationId) cancelAnimationFrame(animationId);
        
        const canvas = new CanvasRenderer('uniform-canvas');
        const maxPos = Math.max(...data.position.map(Math.abs));
        const scale = (canvas.width - 100) / maxPos;
        
        let frameIndex = 0;
        
        function animate() {
            canvas.clear();
            canvas.drawAxes(50, canvas.height / 2);
            
            if (frameIndex < data.position.length) {
                const x = 50 + data.position[frameIndex] * scale;
                const y = canvas.height / 2;
                
                // Draw object
                canvas.drawCircle(x, y, 12, '#2563eb', '#1e40af');
                
                // Draw velocity vector (constant)
                const v = data.velocity[frameIndex];
                canvas.drawVector(x, y, v * 3, 0, '#10b981', 'v');
                
                // Draw info
                canvas.drawText(`t = ${formatNumber(data.time[frameIndex])} s`, 10, 20);
                canvas.drawText(`x = ${formatNumber(data.position[frameIndex])} m`, 10, 40);
                canvas.drawText(`v = ${formatNumber(v)} m/s (constant)`, 10, 60);
                
                frameIndex += 3;
                animationId = requestAnimationFrame(animate);
            }
        }
        
        animate();
    }
}

