/**
 * Canvas Visualization Utilities
 * Provides drawing functions for physics animations
 */

class CanvasRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            console.error(`Canvas with id ${canvasId} not found`);
            return;
        }
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }
    
    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }
    
    drawGrid(spacing = 50, color = '#e2e8f0') {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1;
        
        // Vertical lines
        for (let x = 0; x <= this.width; x += spacing) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }
        
        // Horizontal lines
        for (let y = 0; y <= this.height; y += spacing) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
    }
    
    drawAxes(originX, originY, color = '#0f172a') {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        
        // X-axis
        this.ctx.beginPath();
        this.ctx.moveTo(0, originY);
        this.ctx.lineTo(this.width, originY);
        this.ctx.stroke();
        
        // Y-axis
        this.ctx.beginPath();
        this.ctx.moveTo(originX, 0);
        this.ctx.lineTo(originX, this.height);
        this.ctx.stroke();
        
        // Arrow heads
        this.drawArrowHead(this.width - 10, originY, 0);
        this.drawArrowHead(originX, 10, Math.PI / 2);
    }
    
    drawArrowHead(x, y, angle) {
        const size = 10;
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(angle);
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(-size, -size / 2);
        this.ctx.lineTo(-size, size / 2);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.restore();
    }
    
    drawCircle(x, y, radius, fillColor = '#2563eb', strokeColor = '#1e40af') {
        this.ctx.fillStyle = fillColor;
        this.ctx.strokeStyle = strokeColor;
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.stroke();
    }
    
    drawRocket(x, y, angle, size = 20, moving = true) {
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(angle);
        
        // Rocket body
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.fillRect(-size * 0.4, -size * 0.6, size * 0.8, size * 1.2);
        
        // Rocket cone
        this.ctx.fillStyle = '#c0392b';
        this.ctx.beginPath();
        this.ctx.moveTo(-size * 0.4, -size * 0.6);
        this.ctx.lineTo(0, -size);
        this.ctx.lineTo(size * 0.4, -size * 0.6);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Window
        this.ctx.fillStyle = '#3498db';
        this.ctx.beginPath();
        this.ctx.arc(0, -size * 0.2, size * 0.2, 0, 2 * Math.PI);
        this.ctx.fill();
        
        // Fins
        this.ctx.fillStyle = '#c0392b';
        this.ctx.beginPath();
        this.ctx.moveTo(-size * 0.4, size * 0.4);
        this.ctx.lineTo(-size * 0.7, size * 0.6);
        this.ctx.lineTo(-size * 0.4, size * 0.6);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.moveTo(size * 0.4, size * 0.4);
        this.ctx.lineTo(size * 0.7, size * 0.6);
        this.ctx.lineTo(size * 0.4, size * 0.6);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Flames (if moving)
        if (moving) {
            const flameLength = size * 0.8;
            const flameVariation = Math.random() * 0.3 + 0.7;
            
            // Orange flame
            this.ctx.fillStyle = '#f39c12';
            this.ctx.beginPath();
            this.ctx.moveTo(-size * 0.3, size * 0.6);
            this.ctx.lineTo(0, size * 0.6 + flameLength * flameVariation);
            this.ctx.lineTo(size * 0.3, size * 0.6);
            this.ctx.closePath();
            this.ctx.fill();
            
            // Yellow inner flame
            this.ctx.fillStyle = '#f1c40f';
            this.ctx.beginPath();
            this.ctx.moveTo(-size * 0.15, size * 0.6);
            this.ctx.lineTo(0, size * 0.6 + flameLength * 0.6 * flameVariation);
            this.ctx.lineTo(size * 0.15, size * 0.6);
            this.ctx.closePath();
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    drawVector(startX, startY, dx, dy, color = '#ef4444', label = '') {
        const endX = startX + dx;
        const endY = startY + dy;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        if (length < 1) return;
        
        this.ctx.strokeStyle = color;
        this.ctx.fillStyle = color;
        this.ctx.lineWidth = 3;
        
        // Draw line
        this.ctx.beginPath();
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.stroke();
        
        // Draw arrow head
        const angle = Math.atan2(dy, dx);
        const arrowSize = 12;
        this.ctx.save();
        this.ctx.translate(endX, endY);
        this.ctx.rotate(angle);
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(-arrowSize, -arrowSize / 2);
        this.ctx.lineTo(-arrowSize, arrowSize / 2);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.restore();
        
        // Draw label
        if (label) {
            this.ctx.font = 'bold 14px sans-serif';
            this.ctx.fillText(label, endX + 5, endY - 5);
        }
    }
    
    drawTrajectory(points, color = '#2563eb', lineWidth = 2) {
        if (points.length < 2) return;
        
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.beginPath();
        this.ctx.moveTo(points[0].x, points[0].y);
        
        for (let i = 1; i < points.length; i++) {
            this.ctx.lineTo(points[i].x, points[i].y);
        }
        
        this.ctx.stroke();
    }
    
    drawText(text, x, y, size = 16, color = '#0f172a', align = 'left') {
        this.ctx.fillStyle = color;
        this.ctx.font = `${size}px sans-serif`;
        this.ctx.textAlign = align;
        this.ctx.fillText(text, x, y);
    }
    
    drawRect(x, y, width, height, fillColor = '#2563eb', strokeColor = '#1e40af') {
        this.ctx.fillStyle = fillColor;
        this.ctx.strokeStyle = strokeColor;
        this.ctx.lineWidth = 2;
        this.ctx.fillRect(x, y, width, height);
        this.ctx.strokeRect(x, y, width, height);
    }
    
    drawLine(x1, y1, x2, y2, color = '#0f172a', lineWidth = 2, dashed = false) {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        
        if (dashed) {
            this.ctx.setLineDash([5, 5]);
        } else {
            this.ctx.setLineDash([]);
        }
        
        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.stroke();
        
        this.ctx.setLineDash([]);
    }
    
    drawSpring(x1, y1, x2, y2, coils = 10, amplitude = 10, color = '#7c3aed') {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        
        const dx = x2 - x1;
        const dy = y2 - y1;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        
        this.ctx.save();
        this.ctx.translate(x1, y1);
        this.ctx.rotate(angle);
        
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        
        const segmentLength = length / coils;
        for (let i = 0; i < coils; i++) {
            const x = (i + 0.25) * segmentLength;
            const y = (i % 2 === 0) ? amplitude : -amplitude;
            this.ctx.lineTo(x, y);
            
            const x2 = (i + 0.75) * segmentLength;
            const y2 = (i % 2 === 0) ? -amplitude : amplitude;
            this.ctx.lineTo(x2, y2);
        }
        
        this.ctx.lineTo(length, 0);
        this.ctx.stroke();
        
        this.ctx.restore();
    }
}

// Plotly.js graph helper functions
class GraphPlotter {
    static plotLine(divId, xData, yData, title, xLabel, yLabel, lineColor = '#2563eb') {
        const trace = {
            x: xData,
            y: yData,
            type: 'scatter',
            mode: 'lines',
            line: {
                color: lineColor,
                width: 3
            }
        };
        
        const layout = {
            title: title,
            xaxis: { title: xLabel },
            yaxis: { title: yLabel },
            margin: { t: 50, r: 50, b: 50, l: 50 }
        };
        
        Plotly.newPlot(divId, [trace], layout, { responsive: true });
    }
    
    static plotMultipleLines(divId, traces, title, xLabel, yLabel) {
        const layout = {
            title: title,
            xaxis: { title: xLabel },
            yaxis: { title: yLabel },
            margin: { t: 50, r: 50, b: 50, l: 50 }
        };
        
        Plotly.newPlot(divId, traces, layout, { responsive: true });
    }
    
    static plotTrajectory(divId, xData, yData, title = 'Trajectory') {
        const trace = {
            x: xData,
            y: yData,
            type: 'scatter',
            mode: 'lines',
            line: {
                color: '#2563eb',
                width: 3
            }
        };
        
        const layout = {
            title: title,
            xaxis: { title: 'Horizontal Distance (m)' },
            yaxis: { title: 'Height (m)' },
            margin: { t: 50, r: 50, b: 50, l: 50 },
            aspectratio: { x: 1, y: 1 }
        };
        
        Plotly.newPlot(divId, [trace], layout, { responsive: true });
    }
    
    static plotEnergyBars(divId, ke, pe, total) {
        const data = [{
            x: ['Kinetic', 'Potential', 'Total'],
            y: [ke, pe, total],
            type: 'bar',
            marker: {
                color: ['#2563eb', '#10b981', '#7c3aed']
            }
        }];
        
        const layout = {
            title: 'Energy Distribution',
            yaxis: { title: 'Energy (J)' },
            margin: { t: 50, r: 50, b: 50, l: 50 }
        };
        
        Plotly.newPlot(divId, data, layout, { responsive: true });
    }
}

