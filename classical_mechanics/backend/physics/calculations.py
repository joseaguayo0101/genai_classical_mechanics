"""
Core physics calculation functions using NumPy
"""
import numpy as np
from typing import Dict, List, Tuple

class PhysicsCalculator:
    """Base class for physics calculations"""
    
    @staticmethod
    def validate_positive(value: float, name: str) -> None:
        """Validate that a value is positive"""
        if value < 0:
            raise ValueError(f"{name} must be non-negative")
    
    @staticmethod
    def to_radians(degrees: float) -> float:
        """Convert degrees to radians"""
        return np.radians(degrees)
    
    @staticmethod
    def to_degrees(radians: float) -> float:
        """Convert radians to degrees"""
        return np.degrees(radians)


class MotionCalculator(PhysicsCalculator):
    """Calculations for motion physics"""
    
    @staticmethod
    def uniform_motion(velocity: float, time_max: float, dt: float = 0.1) -> Dict:
        """
        Calculate uniform motion
        Args:
            velocity: constant velocity (m/s)
            time_max: maximum time to simulate (s)
            dt: time step (s)
        Returns:
            Dictionary with time and position arrays
        """
        time = np.arange(0, time_max, dt)
        position = velocity * time
        
        return {
            "time": time.tolist(),
            "position": position.tolist(),
            "velocity": [velocity] * len(time)
        }
    
    @staticmethod
    def accelerated_motion(v0: float, acceleration: float, time_max: float, dt: float = 0.1) -> Dict:
        """
        Calculate motion with constant acceleration
        Args:
            v0: initial velocity (m/s)
            acceleration: constant acceleration (m/s²)
            time_max: maximum time (s)
            dt: time step (s)
        Returns:
            Dictionary with time, position, and velocity arrays
        """
        time = np.arange(0, time_max, dt)
        position = v0 * time + 0.5 * acceleration * time**2
        velocity = v0 + acceleration * time
        
        return {
            "time": time.tolist(),
            "position": position.tolist(),
            "velocity": velocity.tolist(),
            "acceleration": [acceleration] * len(time)
        }
    
    @staticmethod
    def projectile_motion(v0: float, angle_deg: float, gravity: float = 9.81, dt: float = 0.01) -> Dict:
        """
        Calculate projectile motion
        Args:
            v0: initial velocity (m/s)
            angle_deg: launch angle (degrees)
            gravity: gravitational acceleration (m/s²)
            dt: time step (s)
        Returns:
            Dictionary with trajectory data
        """
        angle_rad = np.radians(angle_deg)
        v0x = v0 * np.cos(angle_rad)
        v0y = v0 * np.sin(angle_rad)
        
        # Time of flight
        time_flight = 2 * v0y / gravity
        time = np.arange(0, time_flight, dt)
        
        # Position
        x = v0x * time
        y = v0y * time - 0.5 * gravity * time**2
        
        # Velocity components
        vx = v0x * np.ones_like(time)
        vy = v0y - gravity * time
        
        # Calculate max height and range
        max_height = (v0y**2) / (2 * gravity)
        range_distance = v0x * time_flight
        
        return {
            "time": time.tolist(),
            "x": x.tolist(),
            "y": y.tolist(),
            "vx": vx.tolist(),
            "vy": vy.tolist(),
            "max_height": float(max_height),
            "range": float(range_distance),
            "time_flight": float(time_flight)
        }
    
    @staticmethod
    def circular_motion(radius: float, angular_velocity: float, time_max: float, dt: float = 0.05) -> Dict:
        """
        Calculate circular motion
        Args:
            radius: radius of circular path (m)
            angular_velocity: angular velocity (rad/s)
            time_max: maximum time (s)
            dt: time step (s)
        Returns:
            Dictionary with circular motion data
        """
        time = np.arange(0, time_max, dt)
        theta = angular_velocity * time
        
        # Position
        x = radius * np.cos(theta)
        y = radius * np.sin(theta)
        
        # Velocity (tangential)
        vx = -radius * angular_velocity * np.sin(theta)
        vy = radius * angular_velocity * np.cos(theta)
        
        # Acceleration (centripetal)
        ax = -radius * angular_velocity**2 * np.cos(theta)
        ay = -radius * angular_velocity**2 * np.sin(theta)
        
        centripetal_acc = radius * angular_velocity**2
        tangential_velocity = radius * angular_velocity
        
        return {
            "time": time.tolist(),
            "x": x.tolist(),
            "y": y.tolist(),
            "vx": vx.tolist(),
            "vy": vy.tolist(),
            "ax": ax.tolist(),
            "ay": ay.tolist(),
            "centripetal_acceleration": float(centripetal_acc),
            "tangential_velocity": float(tangential_velocity)
        }


class ForceCalculator(PhysicsCalculator):
    """Calculations for force physics"""
    
    @staticmethod
    def net_force(forces: List[Dict]) -> Dict:
        """
        Calculate net force from multiple force vectors
        Args:
            forces: List of force dictionaries with 'magnitude' and 'angle' (degrees)
        Returns:
            Dictionary with net force components and magnitude
        """
        fx_total = 0.0
        fy_total = 0.0
        
        for force in forces:
            magnitude = force['magnitude']
            angle_rad = np.radians(force['angle'])
            fx_total += magnitude * np.cos(angle_rad)
            fy_total += magnitude * np.sin(angle_rad)
        
        net_magnitude = np.sqrt(fx_total**2 + fy_total**2)
        net_angle = np.degrees(np.arctan2(fy_total, fx_total))
        
        return {
            "fx": float(fx_total),
            "fy": float(fy_total),
            "magnitude": float(net_magnitude),
            "angle": float(net_angle)
        }
    
    @staticmethod
    def newtons_second_law(mass: float, force: float) -> float:
        """Calculate acceleration from F = ma"""
        return force / mass
    
    @staticmethod
    def inclined_plane(mass: float, angle_deg: float, friction_static: float, friction_kinetic: float, gravity: float = 9.81) -> Dict:
        """
        Calculate forces on inclined plane
        Args:
            mass: object mass (kg)
            angle_deg: plane angle (degrees)
            friction_static: coefficient of static friction
            friction_kinetic: coefficient of kinetic friction
            gravity: gravitational acceleration (m/s²)
        Returns:
            Dictionary with force components and motion state
        """
        angle_rad = np.radians(angle_deg)
        weight = mass * gravity
        
        # Force components
        normal_force = weight * np.cos(angle_rad)
        parallel_force = weight * np.sin(angle_rad)
        
        # Friction forces
        max_static_friction = friction_static * normal_force
        kinetic_friction = friction_kinetic * normal_force
        
        # Determine if object will slide
        will_slide = parallel_force > max_static_friction
        
        if will_slide:
            net_force = parallel_force - kinetic_friction
            acceleration = net_force / mass
        else:
            net_force = 0.0
            acceleration = 0.0
        
        return {
            "weight": float(weight),
            "normal_force": float(normal_force),
            "parallel_force": float(parallel_force),
            "perpendicular_force": float(normal_force),
            "max_static_friction": float(max_static_friction),
            "kinetic_friction": float(kinetic_friction),
            "will_slide": bool(will_slide),
            "net_force": float(net_force),
            "acceleration": float(acceleration)
        }
    
    @staticmethod
    def spring_oscillation(spring_constant: float, mass: float, initial_displacement: float, 
                          damping: float = 0.0, time_max: float = 10.0, dt: float = 0.01) -> Dict:
        """
        Calculate spring oscillation (damped harmonic motion)
        Args:
            spring_constant: spring constant k (N/m)
            mass: mass (kg)
            initial_displacement: initial displacement from equilibrium (m)
            damping: damping coefficient (kg/s)
            time_max: maximum time (s)
            dt: time step (s)
        Returns:
            Dictionary with oscillation data
        """
        omega = np.sqrt(spring_constant / mass)  # natural frequency
        
        if damping == 0:
            # Undamped oscillation
            time = np.arange(0, time_max, dt)
            displacement = initial_displacement * np.cos(omega * time)
            velocity = -initial_displacement * omega * np.sin(omega * time)
        else:
            # Damped oscillation
            gamma = damping / (2 * mass)
            omega_d = np.sqrt(omega**2 - gamma**2) if omega > gamma else omega
            time = np.arange(0, time_max, dt)
            displacement = initial_displacement * np.exp(-gamma * time) * np.cos(omega_d * time)
            velocity = initial_displacement * np.exp(-gamma * time) * (-gamma * np.cos(omega_d * time) - omega_d * np.sin(omega_d * time))
        
        # Calculate force and energy
        force = -spring_constant * displacement
        kinetic_energy = 0.5 * mass * velocity**2
        potential_energy = 0.5 * spring_constant * displacement**2
        total_energy = kinetic_energy + potential_energy
        
        return {
            "time": time.tolist(),
            "displacement": displacement.tolist(),
            "velocity": velocity.tolist(),
            "force": force.tolist(),
            "kinetic_energy": kinetic_energy.tolist(),
            "potential_energy": potential_energy.tolist(),
            "total_energy": total_energy.tolist(),
            "period": float(2 * np.pi / omega) if omega > 0 else 0.0,
            "frequency": float(omega / (2 * np.pi)) if omega > 0 else 0.0
        }


class EnergyCalculator(PhysicsCalculator):
    """Calculations for energy physics"""
    
    @staticmethod
    def kinetic_energy(mass: float, velocity: float) -> float:
        """Calculate kinetic energy: KE = 0.5 * m * v²"""
        return 0.5 * mass * velocity**2
    
    @staticmethod
    def potential_energy(mass: float, height: float, gravity: float = 9.81) -> float:
        """Calculate gravitational potential energy: PE = m * g * h"""
        return mass * gravity * height
    
    @staticmethod
    def pendulum_energy_conservation(length: float, initial_angle_deg: float, mass: float, 
                                    friction: bool = False, time_max: float = 10.0, dt: float = 0.01, gravity: float = 9.81) -> Dict:
        """
        Calculate pendulum motion with energy conservation
        Args:
            length: pendulum length (m)
            initial_angle_deg: initial angle from vertical (degrees)
            mass: pendulum mass (kg)
            friction: include air resistance
            time_max: maximum time (s)
            dt: time step (s)
            gravity: gravitational acceleration (m/s²)
        Returns:
            Dictionary with pendulum motion and energy data
        """
        theta0 = np.radians(initial_angle_deg)
        omega = np.sqrt(gravity / length)
        
        time = np.arange(0, time_max, dt)
        
        if not friction:
            # Simple harmonic motion (small angle approximation)
            theta = theta0 * np.cos(omega * time)
            theta_dot = -theta0 * omega * np.sin(omega * time)
        else:
            # Damped oscillation
            gamma = 0.1  # damping coefficient
            omega_d = np.sqrt(omega**2 - gamma**2)
            theta = theta0 * np.exp(-gamma * time) * np.cos(omega_d * time)
            theta_dot = theta0 * np.exp(-gamma * time) * (-gamma * np.cos(omega_d * time) - omega_d * np.sin(omega_d * time))
        
        # Calculate position
        x = length * np.sin(theta)
        y = -length * np.cos(theta) + length  # Height from lowest point
        
        # Calculate energy
        velocity = length * np.abs(theta_dot)
        kinetic_energy = 0.5 * mass * velocity**2
        potential_energy = mass * gravity * y
        total_energy = kinetic_energy + potential_energy
        
        return {
            "time": time.tolist(),
            "x": x.tolist(),
            "y": y.tolist(),
            "angle": np.degrees(theta).tolist(),
            "kinetic_energy": kinetic_energy.tolist(),
            "potential_energy": potential_energy.tolist(),
            "total_energy": total_energy.tolist()
        }
    
    @staticmethod
    def collision(m1: float, v1: float, m2: float, v2: float, elastic: bool = True) -> Dict:
        """
        Calculate collision between two objects
        Args:
            m1, m2: masses (kg)
            v1, v2: initial velocities (m/s)
            elastic: True for elastic, False for perfectly inelastic
        Returns:
            Dictionary with final velocities and energy
        """
        # Initial values
        momentum_initial = m1 * v1 + m2 * v2
        ke_initial = 0.5 * m1 * v1**2 + 0.5 * m2 * v2**2
        
        if elastic:
            # Elastic collision formulas
            v1_final = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2)
            v2_final = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2)
        else:
            # Perfectly inelastic collision (objects stick together)
            v_final = momentum_initial / (m1 + m2)
            v1_final = v_final
            v2_final = v_final
        
        # Final values
        momentum_final = m1 * v1_final + m2 * v2_final
        ke_final = 0.5 * m1 * v1_final**2 + 0.5 * m2 * v2_final**2
        ke_lost = ke_initial - ke_final
        
        return {
            "v1_initial": float(v1),
            "v2_initial": float(v2),
            "v1_final": float(v1_final),
            "v2_final": float(v2_final),
            "momentum_initial": float(momentum_initial),
            "momentum_final": float(momentum_final),
            "ke_initial": float(ke_initial),
            "ke_final": float(ke_final),
            "ke_lost": float(ke_lost),
            "elastic": elastic
        }
    
    @staticmethod
    def work_power(force: float, distance: float, time: float, angle_deg: float = 0.0) -> Dict:
        """
        Calculate work and power
        Args:
            force: applied force (N)
            distance: displacement (m)
            time: time taken (s)
            angle_deg: angle between force and displacement (degrees)
        Returns:
            Dictionary with work and power
        """
        angle_rad = np.radians(angle_deg)
        work = force * distance * np.cos(angle_rad)
        power = work / time if time > 0 else 0.0
        
        return {
            "work": float(work),
            "power": float(power),
            "force": float(force),
            "distance": float(distance),
            "time": float(time),
            "angle": float(angle_deg)
        }

