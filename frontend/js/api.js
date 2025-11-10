/**
 * API Communication Module
 * Handles all backend API requests
 */

const API_BASE_URL = 'http://localhost:8080/api';

class PhysicsAPI {
    /**
     * Generic POST request to API
     */
    static async post(endpoint, data) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.error || 'API request failed');
            }
            
            return result.data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
    
    // Motion API Methods
    static async uniformMotion(velocity, time_max, dt = 0.1) {
        return this.post('/motion/uniform', { velocity, time_max, dt });
    }
    
    static async acceleratedMotion(v0, acceleration, time_max, dt = 0.1) {
        return this.post('/motion/accelerated', { v0, acceleration, time_max, dt });
    }
    
    static async projectileMotion(v0, angle, gravity = 9.81, dt = 0.01) {
        return this.post('/motion/projectile', { v0, angle, gravity, dt });
    }
    
    static async circularMotion(radius, angular_velocity, time_max, dt = 0.05) {
        return this.post('/motion/circular', { radius, angular_velocity, time_max, dt });
    }
    
    // Forces API Methods
    static async netForce(forces) {
        return this.post('/forces/net-force', { forces });
    }
    
    static async calculateAcceleration(mass, force) {
        return this.post('/forces/acceleration', { mass, force });
    }
    
    static async inclinedPlane(mass, angle, friction_static, friction_kinetic, gravity = 9.81) {
        return this.post('/forces/inclined-plane', { 
            mass, angle, friction_static, friction_kinetic, gravity 
        });
    }
    
    static async springOscillation(spring_constant, mass, initial_displacement, damping = 0, time_max = 10, dt = 0.01) {
        return this.post('/forces/spring', { 
            spring_constant, mass, initial_displacement, damping, time_max, dt 
        });
    }
    
    // Energy API Methods
    static async kineticEnergy(mass, velocity) {
        return this.post('/energy/kinetic', { mass, velocity });
    }
    
    static async potentialEnergy(mass, height, gravity = 9.81) {
        return this.post('/energy/potential', { mass, height, gravity });
    }
    
    static async pendulumConservation(length, initial_angle, mass, friction = false, time_max = 10, dt = 0.01, gravity = 9.81) {
        return this.post('/energy/pendulum', { 
            length, initial_angle, mass, friction, time_max, dt, gravity 
        });
    }
    
    static async collision(m1, v1, m2, v2, elastic = true) {
        return this.post('/energy/collision', { m1, v1, m2, v2, elastic });
    }
    
    static async workPower(force, distance, time, angle = 0) {
        return this.post('/energy/work-power', { force, distance, time, angle });
    }
}

// Helper function to update slider value displays
function updateSliderValue(sliderId, valueId, suffix = '') {
    const slider = document.getElementById(sliderId);
    const valueDisplay = document.getElementById(valueId);
    
    if (slider && valueDisplay) {
        slider.addEventListener('input', (e) => {
            valueDisplay.textContent = e.target.value + suffix;
        });
    }
}

// Helper function to show loading state
function showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = 'Loading...';
        element.style.color = '#f59e0b';
    }
}

// Helper function to format numbers
function formatNumber(num, decimals = 2) {
    if (num === null || num === undefined || isNaN(num)) return '--';
    return Number(num).toFixed(decimals);
}

