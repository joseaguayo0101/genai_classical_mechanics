"""
Forces module API routes
"""
from flask import Blueprint, jsonify, request
from physics.calculations import ForceCalculator

forces_bp = Blueprint('forces', __name__)
calc = ForceCalculator()

@forces_bp.route('/net-force', methods=['POST'])
def net_force():
    """Calculate net force from multiple forces"""
    try:
        data = request.json
        forces = data.get('forces', [])
        
        result = calc.net_force(forces)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@forces_bp.route('/acceleration', methods=['POST'])
def calculate_acceleration():
    """Calculate acceleration using F = ma"""
    try:
        data = request.json
        mass = float(data.get('mass', 1))
        force = float(data.get('force', 10))
        
        acceleration = calc.newtons_second_law(mass, force)
        return jsonify({"success": True, "data": {"acceleration": acceleration}})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@forces_bp.route('/inclined-plane', methods=['POST'])
def inclined_plane():
    """Calculate forces on inclined plane"""
    try:
        data = request.json
        mass = float(data.get('mass', 10))
        angle = float(data.get('angle', 30))
        friction_static = float(data.get('friction_static', 0.5))
        friction_kinetic = float(data.get('friction_kinetic', 0.3))
        gravity = float(data.get('gravity', 9.81))
        
        result = calc.inclined_plane(mass, angle, friction_static, friction_kinetic, gravity)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@forces_bp.route('/spring', methods=['POST'])
def spring_oscillation():
    """Calculate spring oscillation"""
    try:
        data = request.json
        spring_constant = float(data.get('spring_constant', 10))
        mass = float(data.get('mass', 1))
        initial_displacement = float(data.get('initial_displacement', 0.5))
        damping = float(data.get('damping', 0))
        time_max = float(data.get('time_max', 10))
        dt = float(data.get('dt', 0.01))
        
        result = calc.spring_oscillation(spring_constant, mass, initial_displacement, damping, time_max, dt)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

