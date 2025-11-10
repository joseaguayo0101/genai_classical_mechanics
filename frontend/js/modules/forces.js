/**
 * Forces Module - JavaScript Controller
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
    initNetForce();
    initInclinedPlane();
    initSpring();
});

// ==================== NET FORCE (F = ma) ====================
function initNetForce() {
    updateSliderValue('nf-mass', 'nf-mass-val', '');
    updateSliderValue('nf-force', 'nf-force-val', '');
    updateSliderValue('nf-angle', 'nf-angle-val', '');
    
    document.getElementById('nf-calculate').addEventListener('click', async () => {
        const mass = parseFloat(document.getElementById('nf-mass').value);
        const forceMag = parseFloat(document.getElementById('nf-force').value);
        const angle = parseFloat(document.getElementById('nf-angle').value);
        
        try {
            // Calculate force components
            const forces = [{ magnitude: forceMag, angle: angle }];
            const netForce = await PhysicsAPI.netForce(forces);
            
            // Calculate acceleration
            const acceleration = netForce.magnitude / mass;
            
            // Update display
            document.getElementById('nf-fx').textContent = formatNumber(netForce.fx);
            document.getElementById('nf-fy').textContent = formatNumber(netForce.fy);
            document.getElementById('nf-accel').textContent = formatNumber(acceleration);
            
            // Draw visualization and auto-animate
            animateNetForce(mass, forceMag, angle, netForce, acceleration);
        } catch (error) {
            console.error('Error calculating net force:', error);
            alert('Error calculating net force. Please try again.');
        }
    });
    
    let nfAnimationId = null;
    
    function animateNetForce(mass, forceMag, angle, netForce, acceleration) {
        if (nfAnimationId) cancelAnimationFrame(nfAnimationId);
        
        const canvas = new CanvasRenderer('nf-canvas');
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const boxSize = Math.max(30, Math.min(60, mass * 5));
        
        let time = 0;
        const dt = 0.05;
        const angleRad = angle * Math.PI / 180;
        const scale = 2;
        
        let posX = 0;
        let posY = 0;
        let velX = 0;
        let velY = 0;
        const accX = (netForce.fx / mass) * 2; // scaled for visualization
        const accY = (-netForce.fy / mass) * 2; // scaled for visualization
        
        function animate() {
            canvas.clear();
            
            // Update physics
            velX += accX * dt;
            velY += accY * dt;
            posX += velX * dt;
            posY += velY * dt;
            
            const objX = centerX + posX;
            const objY = centerY + posY;
            
            // Draw axes
            canvas.drawLine(50, centerY, canvas.width - 50, centerY, '#e2e8f0', 1, true);
            canvas.drawLine(centerX, 50, centerX, canvas.height - 50, '#e2e8f0', 1, true);
            
            // Draw trail
            if (time > 0) {
                canvas.drawCircle(objX, objY, 3, 'rgba(37, 99, 235, 0.3)', 'rgba(37, 99, 235, 0.3)');
            }
            
            // Draw object
            canvas.drawRect(objX - boxSize/2, objY - boxSize/2, boxSize, boxSize, '#2563eb', '#1e40af');
            canvas.drawText(`${mass}kg`, objX, objY + 5, 12, 'white', 'center');
            
            // Draw force vector
            const fx = forceMag * Math.cos(angleRad) * scale;
            const fy = -forceMag * Math.sin(angleRad) * scale;
            canvas.drawVector(objX, objY, fx, fy, '#ef4444', 'F');
            
            // Draw velocity vector
            if (Math.sqrt(velX * velX + velY * velY) > 0.5) {
                canvas.drawVector(objX, objY, velX * 5, velY * 5, '#10b981', 'v');
            }
            
            // Draw info
            canvas.drawText('Newton\'s Second Law: F = ma', 10, 20, 16, '#0f172a');
            canvas.drawText(`Time: ${formatNumber(time)} s`, 10, 45, 14, '#64748b');
            canvas.drawText(`Acceleration: ${formatNumber(acceleration)} m/s²`, 10, 65, 14, '#64748b');
            
            time += dt;
            
            // Continue animation if object is in bounds
            if (objX > 0 && objX < canvas.width && objY > 0 && objY < canvas.height && time < 10) {
                nfAnimationId = requestAnimationFrame(animate);
            }
        }
        
        animate();
    }
}

// ==================== INCLINED PLANE ====================
function initInclinedPlane() {
    updateSliderValue('inc-mass', 'inc-mass-val', '');
    updateSliderValue('inc-angle', 'inc-angle-val', '');
    updateSliderValue('inc-friction-static', 'inc-friction-static-val', '');
    updateSliderValue('inc-friction-kinetic', 'inc-friction-kinetic-val', '');
    
    document.getElementById('inc-calculate').addEventListener('click', async () => {
        const mass = parseFloat(document.getElementById('inc-mass').value);
        const angle = parseFloat(document.getElementById('inc-angle').value);
        const frictionStatic = parseFloat(document.getElementById('inc-friction-static').value);
        const frictionKinetic = parseFloat(document.getElementById('inc-friction-kinetic').value);
        
        try {
            const data = await PhysicsAPI.inclinedPlane(mass, angle, frictionStatic, frictionKinetic);
            
            // Update display
            document.getElementById('inc-normal').textContent = formatNumber(data.normal_force);
            document.getElementById('inc-parallel').textContent = formatNumber(data.parallel_force);
            document.getElementById('inc-static').textContent = formatNumber(data.max_static_friction);
            document.getElementById('inc-slide').textContent = data.will_slide ? 'YES' : 'NO';
            document.getElementById('inc-accel').textContent = formatNumber(data.acceleration);
            
            // Draw visualization with animation
            animateInclinedPlane(mass, angle, data);
        } catch (error) {
            console.error('Error calculating inclined plane:', error);
            alert('Error calculating inclined plane. Please try again.');
        }
    });
    
    let incAnimationId = null;
    
    function animateInclinedPlane(mass, angle, data) {
        if (incAnimationId) cancelAnimationFrame(incAnimationId);
        
        const canvas = new CanvasRenderer('inc-canvas');
        const angleRad = angle * Math.PI / 180;
        const planeLength = 400;
        const baseX = 100;
        const baseY = canvas.height - 100;
        
        let objectPosition = 0.3; // Start at 30% down the plane
        let velocity = 0;
        const scale = 0.5;
        
        function animate() {
            canvas.clear();
            
            // Update object position if sliding
            if (data.will_slide && objectPosition < 0.9) {
                velocity += data.acceleration * 0.01;
                objectPosition += velocity * 0.01;
            }
            
            // Draw inclined plane
            const endX = baseX + planeLength * Math.cos(angleRad);
            const endY = baseY - planeLength * Math.sin(angleRad);
            
            canvas.ctx.fillStyle = '#64748b';
            canvas.ctx.beginPath();
            canvas.ctx.moveTo(baseX, baseY);
            canvas.ctx.lineTo(endX, endY);
            canvas.ctx.lineTo(endX, baseY);
            canvas.ctx.closePath();
            canvas.ctx.fill();
            
            // Draw grid on plane
            canvas.ctx.strokeStyle = '#4a5568';
            canvas.ctx.lineWidth = 1;
            for (let i = 0; i < planeLength; i += 40) {
                const x1 = baseX + i * Math.cos(angleRad);
                const y1 = baseY - i * Math.sin(angleRad);
                const x2 = x1 + 30 * Math.cos(angleRad + Math.PI / 2);
                const y2 = y1 - 30 * Math.sin(angleRad + Math.PI / 2);
                canvas.ctx.beginPath();
                canvas.ctx.moveTo(x1, y1);
                canvas.ctx.lineTo(x2, y2);
                canvas.ctx.stroke();
            }
            
            // Calculate object position
            const objX = baseX + planeLength * objectPosition * Math.cos(angleRad);
            const objY = baseY - planeLength * objectPosition * Math.sin(angleRad);
            const boxSize = 40;
            
            // Draw object on plane
            canvas.ctx.save();
            canvas.ctx.translate(objX, objY);
            canvas.ctx.rotate(-angleRad);
            canvas.drawRect(-boxSize/2, -boxSize/2, boxSize, boxSize, '#2563eb', '#1e40af');
            canvas.drawText(`${mass}kg`, 0, 5, 12, 'white', 'center');
            canvas.ctx.restore();
            
            // Draw force vectors from object center
            const vectorScale = 0.5;
            
            // Weight (downward)
            canvas.drawVector(objX, objY, 0, data.weight * vectorScale, '#ef4444', 'mg');
            
            // Normal force (perpendicular to plane)
            const normalX = -data.normal_force * Math.sin(angleRad) * vectorScale;
            const normalY = -data.normal_force * Math.cos(angleRad) * vectorScale;
            canvas.drawVector(objX, objY, normalX, normalY, '#10b981', 'N');
            
            // Friction force (up the plane if sliding or attempting to slide)
            if (data.will_slide || data.parallel_force > 10) {
                const frictionForce = data.will_slide ? data.kinetic_friction : data.max_static_friction;
                const frictionX = -frictionForce * Math.cos(angleRad) * vectorScale;
                const frictionY = -frictionForce * Math.sin(angleRad) * vectorScale;
                canvas.drawVector(objX, objY, frictionX, frictionY, '#7c3aed', 'f');
            }
            
            // Draw angle arc
            canvas.ctx.strokeStyle = '#0f172a';
            canvas.ctx.lineWidth = 2;
            canvas.ctx.beginPath();
            canvas.ctx.arc(baseX, baseY, 50, -angleRad, 0);
            canvas.ctx.stroke();
            canvas.drawText(`${angle}°`, baseX + 60, baseY - 10, 14, '#0f172a');
            
            // Draw status
            const statusColor = data.will_slide ? '#ef4444' : '#10b981';
            const statusText = data.will_slide ? '⚠️ OBJECT IS SLIDING!' : '✓ OBJECT IS STATIC';
            canvas.drawText(statusText, 10, 30, 18, statusColor);
            
            if (data.will_slide) {
                canvas.drawText(`Acceleration: ${formatNumber(data.acceleration)} m/s²`, 10, 55, 14, '#64748b');
                canvas.drawText(`Velocity: ${formatNumber(velocity)} m/s`, 10, 75, 14, '#64748b');
            }
            
            // Continue animation if sliding
            if (data.will_slide && objectPosition < 0.9) {
                incAnimationId = requestAnimationFrame(animate);
            }
        }
        
        animate();
    }
    
    function drawInclinedPlane(mass, angle, data) {
        const canvas = new CanvasRenderer('inc-canvas');
        canvas.clear();
        
        const angleRad = angle * Math.PI / 180;
        const planeLength = 400;
        const baseX = 100;
        const baseY = canvas.height - 100;
        
        // Draw inclined plane
        const endX = baseX + planeLength * Math.cos(angleRad);
        const endY = baseY - planeLength * Math.sin(angleRad);
        
        canvas.ctx.fillStyle = '#64748b';
        canvas.ctx.beginPath();
        canvas.ctx.moveTo(baseX, baseY);
        canvas.ctx.lineTo(endX, endY);
        canvas.ctx.lineTo(endX, baseY);
        canvas.ctx.closePath();
        canvas.ctx.fill();
        
        // Draw object on plane
        const objX = baseX + planeLength * 0.5 * Math.cos(angleRad);
        const objY = baseY - planeLength * 0.5 * Math.sin(angleRad);
        const boxSize = 40;
        
        canvas.ctx.save();
        canvas.ctx.translate(objX, objY);
        canvas.ctx.rotate(-angleRad);
        canvas.drawRect(-boxSize/2, -boxSize/2, boxSize, boxSize, '#2563eb', '#1e40af');
        canvas.drawText(`${mass}kg`, 0, 5, 12, 'white', 'center');
        canvas.ctx.restore();
        
        // Draw force vectors
        const scale = 0.5;
        
        // Weight (downward)
        canvas.drawVector(objX, objY, 0, data.weight * scale, '#ef4444', 'mg');
        
        // Normal force (perpendicular to plane)
        const normalX = -data.normal_force * Math.sin(angleRad) * scale;
        const normalY = -data.normal_force * Math.cos(angleRad) * scale;
        canvas.drawVector(objX, objY, normalX, normalY, '#10b981', 'N');
        
        // Parallel force (down the plane)
        const parallelX = data.parallel_force * Math.cos(angleRad) * scale;
        const parallelY = data.parallel_force * Math.sin(angleRad) * scale;
        canvas.drawVector(objX, objY, parallelX, parallelY, '#f59e0b', 'F∥');
        
        // Friction force (up the plane, if sliding)
        if (data.will_slide) {
            const frictionForce = data.kinetic_friction;
            const frictionX = -frictionForce * Math.cos(angleRad) * scale;
            const frictionY = -frictionForce * Math.sin(angleRad) * scale;
            canvas.drawVector(objX, objY, frictionX, frictionY, '#7c3aed', 'f');
        }
        
        // Draw angle arc
        canvas.ctx.strokeStyle = '#0f172a';
        canvas.ctx.lineWidth = 2;
        canvas.ctx.beginPath();
        canvas.ctx.arc(baseX, baseY, 50, -angleRad, 0);
        canvas.ctx.stroke();
        canvas.drawText(`${angle}°`, baseX + 60, baseY - 10, 14, '#0f172a');
        
        // Draw status
        const statusColor = data.will_slide ? '#ef4444' : '#10b981';
        const statusText = data.will_slide ? 'OBJECT WILL SLIDE' : 'OBJECT IS STATIC';
        canvas.drawText(statusText, 10, 30, 18, statusColor);
    }
}

// ==================== SPRING FORCES ====================
function initSpring() {
    updateSliderValue('spring-k', 'spring-k-val', '');
    updateSliderValue('spring-mass', 'spring-mass-val', '');
    updateSliderValue('spring-x0', 'spring-x0-val', '');
    updateSliderValue('spring-damping', 'spring-damping-val', '');
    
    let animationId = null;
    let isRunning = false;
    
    document.getElementById('spring-start').addEventListener('click', async () => {
        if (isRunning) return;
        
        const k = parseFloat(document.getElementById('spring-k').value);
        const mass = parseFloat(document.getElementById('spring-mass').value);
        const x0 = parseFloat(document.getElementById('spring-x0').value);
        const damping = parseFloat(document.getElementById('spring-damping').value);
        
        try {
            const data = await PhysicsAPI.springOscillation(k, mass, x0, damping);
            
            // Update info
            document.getElementById('spring-period').textContent = formatNumber(data.period);
            document.getElementById('spring-freq').textContent = formatNumber(data.frequency);
            
            // Plot energy graph
            const traces = [
                {
                    x: data.time,
                    y: data.kinetic_energy,
                    type: 'scatter',
                    mode: 'lines',
                    name: 'Kinetic Energy',
                    line: { color: '#2563eb', width: 2 }
                },
                {
                    x: data.time,
                    y: data.potential_energy,
                    type: 'scatter',
                    mode: 'lines',
                    name: 'Potential Energy',
                    line: { color: '#10b981', width: 2 }
                },
                {
                    x: data.time,
                    y: data.total_energy,
                    type: 'scatter',
                    mode: 'lines',
                    name: 'Total Energy',
                    line: { color: '#7c3aed', width: 2 }
                }
            ];
            
            const layout = {
                title: 'Energy vs Time',
                xaxis: { title: 'Time (s)' },
                yaxis: { title: 'Energy (J)' }
            };
            
            Plotly.newPlot('spring-graph', traces, layout, { responsive: true });
            
            isRunning = true;
            animateSpring(data, mass);
        } catch (error) {
            console.error('Error calculating spring oscillation:', error);
            alert('Error calculating spring oscillation. Please try again.');
        }
    });
    
    document.getElementById('spring-stop').addEventListener('click', () => {
        isRunning = false;
        if (animationId) cancelAnimationFrame(animationId);
    });
    
    function animateSpring(data, mass) {
        const canvas = new CanvasRenderer('spring-canvas');
        const anchorX = 100;
        const anchorY = canvas.height / 2;
        const equilibrium = 400;
        const scale = 100;
        
        let frameIndex = 0;
        
        function animate() {
            if (!isRunning) return;
            
            canvas.clear();
            
            // Draw anchor point
            canvas.drawCircle(anchorX, anchorY, 8, '#64748b', '#475569');
            
            // Draw equilibrium line
            canvas.drawLine(equilibrium, 50, equilibrium, canvas.height - 50, '#e2e8f0', 2, true);
            canvas.drawText('Equilibrium', equilibrium + 10, 40, 12, '#64748b');
            
            // Calculate object position
            const displacement = data.displacement[frameIndex];
            const objX = equilibrium + displacement * scale;
            const objY = anchorY;
            
            // Draw spring
            canvas.drawSpring(anchorX, anchorY, objX - 20, objY, 15, 10);
            
            // Draw object
            const boxSize = 40;
            canvas.drawRect(objX - boxSize/2, objY - boxSize/2, boxSize, boxSize, '#2563eb', '#1e40af');
            canvas.drawText(`${mass}kg`, objX, objY + 5, 12, 'white', 'center');
            
            // Draw force vector
            const force = data.force[frameIndex];
            if (Math.abs(force) > 0.5) {
                canvas.drawVector(objX, objY, force * 3, 0, '#ef4444', 'F');
            }
            
            // Draw info
            canvas.drawText(`t = ${formatNumber(data.time[frameIndex])} s`, 10, 20);
            canvas.drawText(`x = ${formatNumber(displacement)} m`, 10, 40);
            canvas.drawText(`F = ${formatNumber(force)} N`, 10, 60);
            canvas.drawText(`KE = ${formatNumber(data.kinetic_energy[frameIndex])} J`, 10, 80);
            canvas.drawText(`PE = ${formatNumber(data.potential_energy[frameIndex])} J`, 10, 100);
            
            frameIndex = (frameIndex + 2) % data.time.length;
            animationId = requestAnimationFrame(animate);
        }
        
        animate();
    }
}

