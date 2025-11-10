/**
 * Energy Module - JavaScript Controller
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
    initPendulum();
    initCollision();
    initWorkPower();
});

// ==================== PENDULUM ENERGY CONSERVATION ====================
function initPendulum() {
    updateSliderValue('pend-length', 'pend-length-val', '');
    updateSliderValue('pend-angle', 'pend-angle-val', '');
    updateSliderValue('pend-mass', 'pend-mass-val', '');
    
    let animationId = null;
    let isRunning = false;
    
    document.getElementById('pend-start').addEventListener('click', async () => {
        if (isRunning) return;
        
        const length = parseFloat(document.getElementById('pend-length').value);
        const angle = parseFloat(document.getElementById('pend-angle').value);
        const mass = parseFloat(document.getElementById('pend-mass').value);
        const friction = document.getElementById('pend-friction').checked;
        
        try {
            const data = await PhysicsAPI.pendulumConservation(length, angle, mass, friction);
            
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
                title: 'Energy Conservation',
                xaxis: { title: 'Time (s)' },
                yaxis: { title: 'Energy (J)' }
            };
            
            Plotly.newPlot('pend-graph', traces, layout, { responsive: true });
            
            isRunning = true;
            animatePendulum(data, length, mass);
        } catch (error) {
            console.error('Error calculating pendulum:', error);
            alert('Error calculating pendulum. Please try again.');
        }
    });
    
    document.getElementById('pend-stop').addEventListener('click', () => {
        isRunning = false;
        if (animationId) cancelAnimationFrame(animationId);
    });
    
    function animatePendulum(data, length, mass) {
        const canvas = new CanvasRenderer('pend-canvas');
        const anchorX = canvas.width / 2;
        const anchorY = 80;
        const scale = 150;
        
        let frameIndex = 0;
        
        function animate() {
            if (!isRunning) return;
            
            canvas.clear();
            
            // Draw anchor
            canvas.drawCircle(anchorX, anchorY, 8, '#64748b', '#475569');
            
            // Calculate bob position
            const x = anchorX + data.x[frameIndex] * scale;
            const y = anchorY + (length * scale) - data.y[frameIndex] * scale;
            
            // Draw string
            canvas.drawLine(anchorX, anchorY, x, y, '#64748b', 2);
            
            // Draw bob
            const bobRadius = Math.max(12, Math.min(25, mass * 10));
            canvas.drawCircle(x, y, bobRadius, '#2563eb', '#1e40af');
            
            // Draw trajectory arc
            canvas.ctx.strokeStyle = '#e2e8f0';
            canvas.ctx.lineWidth = 1;
            canvas.ctx.setLineDash([5, 5]);
            canvas.ctx.beginPath();
            canvas.ctx.arc(anchorX, anchorY, length * scale, 0, Math.PI);
            canvas.ctx.stroke();
            canvas.ctx.setLineDash([]);
            
            // Draw energy bars
            const barWidth = 60;
            const barX = 20;
            const barBaseY = canvas.height - 50;
            const maxEnergy = Math.max(...data.total_energy);
            const energyScale = 150 / maxEnergy;
            
            // KE bar
            const keHeight = data.kinetic_energy[frameIndex] * energyScale;
            canvas.drawRect(barX, barBaseY - keHeight, barWidth, keHeight, '#2563eb', '#1e40af');
            canvas.drawText('KE', barX + barWidth/2, barBaseY + 20, 12, '#2563eb', 'center');
            
            // PE bar
            const peHeight = data.potential_energy[frameIndex] * energyScale;
            canvas.drawRect(barX + 80, barBaseY - peHeight, barWidth, peHeight, '#10b981', '#059669');
            canvas.drawText('PE', barX + 80 + barWidth/2, barBaseY + 20, 12, '#10b981', 'center');
            
            // Total E bar
            const totalHeight = data.total_energy[frameIndex] * energyScale;
            canvas.drawRect(barX + 160, barBaseY - totalHeight, barWidth, totalHeight, '#7c3aed', '#6d28d9');
            canvas.drawText('Total', barX + 160 + barWidth/2, barBaseY + 20, 12, '#7c3aed', 'center');
            
            // Update energy display
            document.getElementById('pend-ke').textContent = formatNumber(data.kinetic_energy[frameIndex]);
            document.getElementById('pend-pe').textContent = formatNumber(data.potential_energy[frameIndex]);
            document.getElementById('pend-total').textContent = formatNumber(data.total_energy[frameIndex]);
            
            // Draw info
            canvas.drawText(`t = ${formatNumber(data.time[frameIndex])} s`, canvas.width - 150, 20);
            canvas.drawText(`θ = ${formatNumber(data.angle[frameIndex])}°`, canvas.width - 150, 40);
            
            frameIndex = (frameIndex + 2) % data.time.length;
            animationId = requestAnimationFrame(animate);
        }
        
        animate();
    }
}

// ==================== COLLISION SIMULATOR ====================
function initCollision() {
    updateSliderValue('coll-m1', 'coll-m1-val', '');
    updateSliderValue('coll-v1', 'coll-v1-val', '');
    updateSliderValue('coll-m2', 'coll-m2-val', '');
    updateSliderValue('coll-v2', 'coll-v2-val', '');
    
    let collisionData = null;
    let animationId = null;
    
    document.getElementById('coll-calculate').addEventListener('click', async () => {
        const m1 = parseFloat(document.getElementById('coll-m1').value);
        const v1 = parseFloat(document.getElementById('coll-v1').value);
        const m2 = parseFloat(document.getElementById('coll-m2').value);
        const v2 = parseFloat(document.getElementById('coll-v2').value);
        const elastic = document.querySelector('input[name="collision-type"]:checked').value === 'elastic';
        
        try {
            collisionData = await PhysicsAPI.collision(m1, v1, m2, v2, elastic);
            
            // Update display
            document.getElementById('coll-p-before').textContent = formatNumber(collisionData.momentum_initial);
            document.getElementById('coll-ke-before').textContent = formatNumber(collisionData.ke_initial);
            document.getElementById('coll-v1-after').textContent = formatNumber(collisionData.v1_final);
            document.getElementById('coll-v2-after').textContent = formatNumber(collisionData.v2_final);
            document.getElementById('coll-p-after').textContent = formatNumber(collisionData.momentum_final);
            document.getElementById('coll-ke-after').textContent = formatNumber(collisionData.ke_final);
            document.getElementById('coll-ke-lost').textContent = formatNumber(collisionData.ke_lost);
            
            // Plot momentum and energy bars
            plotCollisionGraph(collisionData);
            
            // Draw static collision diagram
            drawCollisionStatic(m1, v1, m2, v2, collisionData);
            
            // Auto-trigger animation after a brief moment
            setTimeout(() => {
                animateCollision(m1, v1, m2, v2, collisionData);
            }, 500);
        } catch (error) {
            console.error('Error calculating collision:', error);
            alert('Error calculating collision. Please try again.');
        }
    });
    
    document.getElementById('coll-animate').addEventListener('click', () => {
        if (!collisionData) {
            alert('Please calculate collision first!');
            return;
        }
        
        const m1 = parseFloat(document.getElementById('coll-m1').value);
        const v1 = parseFloat(document.getElementById('coll-v1').value);
        const m2 = parseFloat(document.getElementById('coll-m2').value);
        const v2 = parseFloat(document.getElementById('coll-v2').value);
        
        animateCollision(m1, v1, m2, v2, collisionData);
    });
    
    function plotCollisionGraph(data) {
        const barData = [{
            x: ['Before', 'After'],
            y: [data.momentum_initial, data.momentum_final],
            type: 'bar',
            name: 'Momentum (kg·m/s)',
            marker: { color: '#2563eb' }
        }, {
            x: ['Before', 'After'],
            y: [data.ke_initial, data.ke_final],
            type: 'bar',
            name: 'Kinetic Energy (J)',
            marker: { color: '#10b981' }
        }];
        
        const layout = {
            title: 'Conservation Laws',
            barmode: 'group',
            yaxis: { title: 'Value' }
        };
        
        Plotly.newPlot('coll-graph', barData, layout, { responsive: true });
    }
    
    function drawCollisionStatic(m1, v1, m2, v2, data) {
        const canvas = new CanvasRenderer('coll-canvas');
        canvas.clear();
        
        const y = canvas.height / 2;
        const scale = 5;
        
        // Before collision
        canvas.drawText('BEFORE COLLISION', canvas.width / 2, 30, 18, '#0f172a', 'center');
        
        const obj1X = 150;
        const obj2X = 550;
        
        // Object 1
        const size1 = Math.max(20, Math.min(50, m1 * 20));
        canvas.drawCircle(obj1X, y, size1, '#2563eb', '#1e40af');
        canvas.drawText(`m₁=${m1}kg`, obj1X, y + 5, 12, 'white', 'center');
        canvas.drawVector(obj1X, y - size1 - 10, v1 * scale, 0, '#ef4444', `v₁=${v1}m/s`);
        
        // Object 2
        const size2 = Math.max(20, Math.min(50, m2 * 20));
        canvas.drawCircle(obj2X, y, size2, '#10b981', '#059669');
        canvas.drawText(`m₂=${m2}kg`, obj2X, y + 5, 12, 'white', 'center');
        if (Math.abs(v2) > 0.1) {
            canvas.drawVector(obj2X, y - size2 - 10, v2 * scale, 0, '#f59e0b', `v₂=${v2}m/s`);
        }
        
        // After collision (below)
        canvas.drawText('AFTER COLLISION', canvas.width / 2, y + 120, 18, '#0f172a', 'center');
        
        const afterY = y + 180;
        
        // Object 1 after
        canvas.drawCircle(obj1X, afterY, size1, '#2563eb', '#1e40af');
        canvas.drawText(`m₁=${m1}kg`, obj1X, afterY + 5, 12, 'white', 'center');
        canvas.drawVector(obj1X, afterY - size1 - 10, data.v1_final * scale, 0, '#ef4444', `v₁'=${formatNumber(data.v1_final)}m/s`);
        
        // Object 2 after
        canvas.drawCircle(obj2X, afterY, size2, '#10b981', '#059669');
        canvas.drawText(`m₂=${m2}kg`, obj2X, afterY + 5, 12, 'white', 'center');
        canvas.drawVector(obj2X, afterY - size2 - 10, data.v2_final * scale, 0, '#f59e0b', `v₂'=${formatNumber(data.v2_final)}m/s`);
    }
    
    function animateCollision(m1, v1, m2, v2, data) {
        if (animationId) cancelAnimationFrame(animationId);
        
        const canvas = new CanvasRenderer('coll-canvas');
        const y = canvas.height / 2;
        const size1 = Math.max(20, Math.min(50, m1 * 20));
        const size2 = Math.max(20, Math.min(50, m2 * 20));
        
        let t = 0;
        const dt = 0.05;
        const collisionTime = 2;
        let collided = false;
        
        let x1 = 150;
        let x2 = 550;
        
        function animate() {
            canvas.clear();
            
            if (!collided) {
                // Before collision
                x1 += v1 * dt * 10;
                x2 += v2 * dt * 10;
                
                // Check collision
                if (Math.abs(x1 - x2) < (size1 + size2)) {
                    collided = true;
                }
                
                canvas.drawCircle(x1, y, size1, '#2563eb', '#1e40af');
                canvas.drawCircle(x2, y, size2, '#10b981', '#059669');
                canvas.drawText('BEFORE COLLISION', canvas.width / 2, 30, 18, '#0f172a', 'center');
            } else {
                // After collision
                x1 += data.v1_final * dt * 10;
                x2 += data.v2_final * dt * 10;
                
                canvas.drawCircle(x1, y, size1, '#2563eb', '#1e40af');
                canvas.drawCircle(x2, y, size2, '#10b981', '#059669');
                canvas.drawText('AFTER COLLISION', canvas.width / 2, 30, 18, '#ef4444', 'center');
            }
            
            t += dt;
            
            if (t < 10 && (x1 < canvas.width + 100 && x1 > -100)) {
                animationId = requestAnimationFrame(animate);
            }
        }
        
        animate();
    }
}

// ==================== WORK & POWER ====================
function initWorkPower() {
    updateSliderValue('wp-force', 'wp-force-val', '');
    updateSliderValue('wp-distance', 'wp-distance-val', '');
    updateSliderValue('wp-angle', 'wp-angle-val', '');
    updateSliderValue('wp-time', 'wp-time-val', '');
    
    let wpAnimationId = null;
    
    document.getElementById('wp-calculate').addEventListener('click', async () => {
        const force = parseFloat(document.getElementById('wp-force').value);
        const distance = parseFloat(document.getElementById('wp-distance').value);
        const angle = parseFloat(document.getElementById('wp-angle').value);
        const time = parseFloat(document.getElementById('wp-time').value);
        
        try {
            const data = await PhysicsAPI.workPower(force, distance, time, angle);
            
            // Update display
            document.getElementById('wp-work').textContent = formatNumber(data.work);
            document.getElementById('wp-power').textContent = formatNumber(data.power);
            document.getElementById('wp-eff-force').textContent = formatNumber(force * Math.cos(angle * Math.PI / 180));
            
            // Auto-animate work being done
            animateWorkPower(force, distance, angle, time, data);
        } catch (error) {
            console.error('Error calculating work & power:', error);
            alert('Error calculating work & power. Please try again.');
        }
    });
    
    function animateWorkPower(force, distance, angle, time, data) {
        if (wpAnimationId) cancelAnimationFrame(wpAnimationId);
        
        const canvas = new CanvasRenderer('wp-canvas');
        const startX = 100;
        const startY = canvas.height / 2;
        const scale = Math.min(5, (canvas.width - 200) / distance);
        const angleRad = angle * Math.PI / 180;
        
        let currentTime = 0;
        const animationDuration = Math.max(2, Math.min(time, 5)); // 2-5 seconds for animation
        const dt = 0.02;
        
        function animate() {
            canvas.clear();
            
            // Calculate current progress (0 to 1)
            const progress = Math.min(currentTime / animationDuration, 1);
            const currentDistance = distance * progress;
            const currentWork = data.work * progress;
            
            // Current object position
            const objX = startX + currentDistance * scale;
            const objY = startY;
            
            // Draw ground/surface line
            canvas.drawLine(50, startY + 30, canvas.width - 50, startY + 30, '#94a3b8', 2);
            
            // Draw start position marker
            canvas.drawLine(startX, startY - 40, startX, startY + 40, '#94a3b8', 2, true);
            canvas.drawText('Start', startX, startY + 55, 12, '#64748b', 'center');
            
            // Draw end position marker
            const endX = startX + distance * scale;
            canvas.drawLine(endX, startY - 40, endX, startY + 40, '#10b981', 2, true);
            canvas.drawText('End', endX, startY + 55, 12, '#10b981', 'center');
            
            // Draw distance measurement
            canvas.drawLine(startX, startY - 60, endX, startY - 60, '#7c3aed', 2);
            canvas.drawText(`${formatNumber(distance)} m`, (startX + endX) / 2, startY - 70, 14, '#7c3aed', 'center');
            
            // Draw travel path up to current position
            if (progress > 0) {
                canvas.ctx.strokeStyle = '#f59e0b';
                canvas.ctx.lineWidth = 4;
                canvas.ctx.setLineDash([]);
                canvas.ctx.beginPath();
                canvas.ctx.moveTo(startX, startY);
                canvas.ctx.lineTo(objX, objY);
                canvas.ctx.stroke();
            }
            
            // Draw object (box being pushed/pulled)
            const boxSize = 50;
            canvas.drawRect(objX - boxSize/2, objY - boxSize/2, boxSize, boxSize, '#2563eb', '#1e40af');
            
            // Draw object label
            canvas.drawText('Object', objX, objY + 5, 12, 'white', 'center');
            
            // Draw force vector on object
            const forceScale = 3;
            const fx = force * Math.cos(angleRad) * forceScale;
            const fy = -force * Math.sin(angleRad) * forceScale;
            
            if (progress < 1) {
                canvas.drawVector(objX, objY, fx, fy, '#ef4444', `F=${force}N`);
                
                // Draw force components if angle is not 0
                if (Math.abs(angle) > 0.1) {
                    // Horizontal component
                    canvas.drawVector(objX, objY, fx, 0, '#f59e0b', 'Fx');
                    // Vertical component (if significant)
                    if (Math.abs(fy) > 5) {
                        canvas.drawVector(objX, objY, 0, fy, '#10b981', 'Fy');
                    }
                }
            }
            
            // Draw work meter/progress bar
            const meterX = 20;
            const meterY = 20;
            const meterWidth = 200;
            const meterHeight = 30;
            
            // Meter background
            canvas.ctx.fillStyle = '#e2e8f0';
            canvas.ctx.fillRect(meterX, meterY, meterWidth, meterHeight);
            
            // Meter fill (progress)
            const fillWidth = meterWidth * progress;
            const gradient = canvas.ctx.createLinearGradient(meterX, 0, meterX + meterWidth, 0);
            gradient.addColorStop(0, '#10b981');
            gradient.addColorStop(1, '#3b82f6');
            canvas.ctx.fillStyle = gradient;
            canvas.ctx.fillRect(meterX, meterY, fillWidth, meterHeight);
            
            // Meter border
            canvas.ctx.strokeStyle = '#0f172a';
            canvas.ctx.lineWidth = 2;
            canvas.ctx.strokeRect(meterX, meterY, meterWidth, meterHeight);
            
            // Meter label
            canvas.drawText('Work Done', meterX + meterWidth / 2, meterY + meterHeight / 2 + 5, 14, 'white', 'center');
            
            // Draw info panel
            canvas.drawText('Work & Power Calculation', 10, meterY + meterHeight + 30, 16, '#0f172a');
            canvas.drawText(`Distance: ${formatNumber(currentDistance)} / ${formatNumber(distance)} m`, 10, meterY + meterHeight + 55, 14, '#64748b');
            canvas.drawText(`Work: ${formatNumber(currentWork)} / ${formatNumber(data.work)} J`, 10, meterY + meterHeight + 75, 14, '#10b981');
            canvas.drawText(`Time: ${formatNumber(currentTime)} / ${formatNumber(animationDuration)} s`, 10, meterY + meterHeight + 95, 14, '#64748b');
            
            if (progress < 1) {
                canvas.drawText(`Power: ${formatNumber(currentWork / Math.max(currentTime, 0.01))} W`, 10, meterY + meterHeight + 115, 14, '#2563eb');
            } else {
                canvas.drawText(`Average Power: ${formatNumber(data.power)} W`, 10, meterY + meterHeight + 115, 14, '#2563eb');
                canvas.drawText('✓ COMPLETE!', 10, meterY + meterHeight + 135, 16, '#10b981');
            }
            
            // Draw formula box
            const formulaY = canvas.height - 80;
            canvas.ctx.fillStyle = 'rgba(124, 58, 237, 0.1)';
            canvas.ctx.fillRect(10, formulaY, 280, 70);
            canvas.ctx.strokeStyle = '#7c3aed';
            canvas.ctx.lineWidth = 2;
            canvas.ctx.strokeRect(10, formulaY, 280, 70);
            
            canvas.drawText('W = F · d · cos(θ)', 20, formulaY + 25, 14, '#7c3aed');
            canvas.drawText(`P = W / t`, 20, formulaY + 50, 14, '#7c3aed');
            
            // Continue animation
            if (progress < 1) {
                currentTime += dt;
                wpAnimationId = requestAnimationFrame(animate);
            }
        }
        
        animate();
    }
    
    function drawWorkPower(force, distance, angle, data) {
        const canvas = new CanvasRenderer('wp-canvas');
        canvas.clear();
        
        const startX = 100;
        const startY = canvas.height / 2;
        const scale = 5;
        
        // Draw object at start
        canvas.drawRect(startX - 20, startY - 20, 40, 40, '#2563eb', '#1e40af');
        
        // Draw displacement vector
        canvas.drawVector(startX, startY, distance * scale, 0, '#10b981', `d = ${distance}m`);
        
        // Draw force vector
        const angleRad = angle * Math.PI / 180;
        const fx = force * Math.cos(angleRad) * scale * 0.5;
        const fy = -force * Math.sin(angleRad) * scale * 0.5;
        canvas.drawVector(startX, startY, fx, fy, '#ef4444', `F = ${force}N`);
        
        // Draw angle arc
        if (angle > 0) {
            canvas.ctx.strokeStyle = '#7c3aed';
            canvas.ctx.lineWidth = 2;
            canvas.ctx.beginPath();
            canvas.ctx.arc(startX, startY, 60, -angleRad, 0);
            canvas.ctx.stroke();
            canvas.drawText(`${angle}°`, startX + 70, startY - 20, 14, '#7c3aed');
        }
        
        // Draw object at end
        const endX = startX + distance * scale;
        canvas.drawRect(endX - 20, startY - 20, 40, 40, '#2563eb', '#1e40af');
        canvas.ctx.globalAlpha = 0.3;
        canvas.drawRect(endX - 20, startY - 20, 40, 40, '#2563eb', '#1e40af');
        canvas.ctx.globalAlpha = 1.0;
        
        // Draw formulas and results
        canvas.drawText('Work & Power Formulas', 10, 30, 18, '#0f172a');
        canvas.drawText(`W = F·d·cos(θ) = ${formatNumber(data.work)} J`, 10, 55, 14, '#64748b');
        canvas.drawText(`P = W/t = ${formatNumber(data.power)} W`, 10, 75, 14, '#64748b');
        canvas.drawText(`Effective Force = ${formatNumber(force * Math.cos(angleRad))} N`, 10, 95, 14, '#64748b');
    }
}

