"""
Physics Education Web Application - Main Flask Server
"""
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import os

# Import route blueprints
from routes.motion import motion_bp
from routes.forces import forces_bp
from routes.energy import energy_bp

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)

# Register blueprints
app.register_blueprint(motion_bp, url_prefix='/api/motion')
app.register_blueprint(forces_bp, url_prefix='/api/forces')
app.register_blueprint(energy_bp, url_prefix='/api/energy')

@app.route('/')
def index():
    """Serve the main landing page"""
    return send_from_directory('../frontend', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    """Serve static files"""
    return send_from_directory('../frontend', path)

@app.errorhandler(404)
def not_found(e):
    """Handle 404 errors"""
    return jsonify({"error": "Resource not found"}), 404

@app.errorhandler(500)
def server_error(e):
    """Handle 500 errors"""
    return jsonify({"error": "Internal server error"}), 500

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🚀 Physics Education Web Application")
    print("="*60)
    print("🌐 Server running at: http://localhost:8080")
    print("📚 Open your browser and navigate to the URL above")
    print("⌨️  Press CTRL+C to stop the server")
    print("="*60 + "\n")
    app.run(debug=True, host='localhost', port=8080)

