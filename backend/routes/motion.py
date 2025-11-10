"""
Motion module API routes
"""
from flask import Blueprint, jsonify, request
from physics.calculations import MotionCalculator

motion_bp = Blueprint('motion', __name__)
calc = MotionCalculator()

@motion_bp.route('/uniform', methods=['POST'])
def uniform_motion():
    """Calculate uniform motion"""
    try:
        data = request.json
        velocity = float(data.get('velocity', 10))
        time_max = float(data.get('time_max', 10))
        dt = float(data.get('dt', 0.1))
        
        result = calc.uniform_motion(velocity, time_max, dt)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@motion_bp.route('/accelerated', methods=['POST'])
def accelerated_motion():
    """Calculate accelerated motion"""
    try:
        data = request.json
        v0 = float(data.get('v0', 0))
        acceleration = float(data.get('acceleration', 5))
        time_max = float(data.get('time_max', 10))
        dt = float(data.get('dt', 0.1))
        
        result = calc.accelerated_motion(v0, acceleration, time_max, dt)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@motion_bp.route('/projectile', methods=['POST'])
def projectile_motion():
    """Calculate projectile motion"""
    try:
        data = request.json
        v0 = float(data.get('v0', 20))
        angle = float(data.get('angle', 45))
        gravity = float(data.get('gravity', 9.81))
        dt = float(data.get('dt', 0.01))
        
        result = calc.projectile_motion(v0, angle, gravity, dt)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@motion_bp.route('/circular', methods=['POST'])
def circular_motion():
    """Calculate circular motion"""
    try:
        data = request.json
        radius = float(data.get('radius', 5))
        angular_velocity = float(data.get('angular_velocity', 1))
        time_max = float(data.get('time_max', 10))
        dt = float(data.get('dt', 0.05))
        
        result = calc.circular_motion(radius, angular_velocity, time_max, dt)
        return jsonify({"success": True, "data": result})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

