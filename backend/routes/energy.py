"""
Energy module API routes
"""
from flask import Blueprint, jsonify, request
from physics.calculations import EnergyCalculator

energy_bp = Blueprint('energy', __name__)
calc = EnergyCalculator()

@energy_bp.route('/kinetic', methods=['POST'])
def kinetic_energy():
    """Calculate kinetic energy"""
    try:
        data = request.json
        mass = float(data.get('mass', 1))
        velocity = float(data.get('velocity', 10))
        
        ke = calc.kinetic_energy(mass, velocity)
        return jsonify({"success": True, "data": {"kinetic_energy": ke}})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@energy_bp.route('/potential', methods=['POST'])
def potential_energy():
    """Calculate potential energy"""
    try:
        data = request.json
        mass = float(data.get('mass', 1))
        height = float(data.get('height', 10))
        gravity = float(data.get('gravity', 9.81))
        
        pe = calc.potential_energy(mass, height, gravity)
        return jsonify({"success": True, "data": {"potential_energy": pe}})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@energy_bp.route('/pendulum', methods=['POST'])
def pendulum_conservation():
    """Calculate pendulum with energy conservation"""
    try:
        data = request.json
        length = float(data.get('length', 2))
        initial_angle = float(data.get('initial_angle', 45))
        mass = float(data.get('mass', 1))
        friction = bool(data.get('friction', False))
        time_max = float(data.get('time_max', 10))
        dt = float(data.get('dt', 0.01))
        gravity = float(data.get('gravity', 9.81))
        
        result = calc.pendulum_energy_conservation(length, initial_angle, mass, friction, time_max, dt, gravity)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@energy_bp.route('/collision', methods=['POST'])
def collision():
    """Calculate collision between two objects"""
    try:
        data = request.json
        m1 = float(data.get('m1', 1))
        v1 = float(data.get('v1', 10))
        m2 = float(data.get('m2', 1))
        v2 = float(data.get('v2', 0))
        elastic = bool(data.get('elastic', True))
        
        result = calc.collision(m1, v1, m2, v2, elastic)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@energy_bp.route('/work-power', methods=['POST'])
def work_power():
    """Calculate work and power"""
    try:
        data = request.json
        force = float(data.get('force', 10))
        distance = float(data.get('distance', 5))
        time = float(data.get('time', 2))
        angle = float(data.get('angle', 0))
        
        result = calc.work_power(force, distance, time, angle)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

