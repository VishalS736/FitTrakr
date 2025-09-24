from flask import Flask, jsonify, request, send_from_directory, abort
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, logout_user, current_user, login_required
from flask_bcrypt import Bcrypt
import os
from datetime import datetime, timedelta, timezone

# --- APP SETUP ---
app = Flask(__name__, static_folder='static', static_url_path='')
# Use an absolute path for the database file
db_path = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'instance', 'database.db')
os.makedirs(os.path.dirname(db_path), exist_ok=True) # Ensure the 'instance' directory exists
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SECRET_KEY'] = 'a-very-secret-key-that-you-should-change' # Change this!
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
login_manager = LoginManager(app)
login_manager.login_view = 'login' # Redirect to login if user is not authenticated

# --- DATABASE MODELS ---
class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(150), unique=True, nullable=False)
    password = db.Column(db.String(150), nullable=False)

class FoodItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    calories = db.Column(db.Float, nullable=False)
    protein = db.Column(db.Float, nullable=False)
    carbs = db.Column(db.Float, nullable=False)
    fat = db.Column(db.Float, nullable=False)
    fiber = db.Column(db.Float, nullable=False)

class LogEntry(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    food_name = db.Column(db.String(100), nullable=False)
    serving = db.Column(db.Float, nullable=False)
    calories = db.Column(db.Float, nullable=False)
    protein = db.Column(db.Float, nullable=False)
    carbs = db.Column(db.Float, nullable=False)
    fat = db.Column(db.Float, nullable=False)
    date = db.Column(db.Date, nullable=False, default=lambda: datetime.now(timezone.utc).date())

# --- USER AUTHENTICATION ---
@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    if User.query.filter_by(username=username).first():
        return jsonify({'message': 'Username already exists'}), 409
    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    new_user = User(username=username, password=hashed_password)
    db.session.add(new_user)
    db.session.commit()
    login_user(new_user)
    return jsonify({'message': 'User created successfully', 'username': new_user.username}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(username=data.get('username')).first()
    if user and bcrypt.check_password_hash(user.password, data.get('password')):
        login_user(user)
        return jsonify({'message': 'Login successful', 'username': user.username}), 200
    return jsonify({'message': 'Invalid credentials'}), 401

@app.route('/api/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({'message': 'Logout successful'}), 200

@app.route('/api/session', methods=['GET'])
def session_status():
    if current_user.is_authenticated:
        return jsonify({'logged_in': True, 'username': current_user.username})
    return jsonify({'logged_in': False})

# --- API ROUTES FOR DATA ---
@app.route('/api/foods', methods=['GET'])
@login_required
def get_foods():
    search_term = request.args.get('q', '').lower()
    if len(search_term) < 2:
        return jsonify([])
    foods = FoodItem.query.filter(FoodItem.name.ilike(f'%{search_term}%')).all()
    food_list = [{'id': f.id, 'name': f.name} for f in foods]
    return jsonify(food_list)

@app.route('/api/food/<string:food_name>', methods=['GET'])
@login_required
def get_food_details(food_name):
    food = FoodItem.query.filter_by(name=food_name).first()
    if not food:
        abort(404, description="Food not found")
    return jsonify({
        'name': food.name,
        'calories': food.calories,
        'protein': food.protein,
        'carbs': food.carbs,
        'fat': food.fat,
        'fiber': food.fiber
    })
    
@app.route('/api/log', methods=['GET', 'POST'])
@login_required
def handle_log():
    if request.method == 'POST':
        data = request.get_json()
        new_entry = LogEntry(
            user_id=current_user.id,
            food_name=data['name'],
            serving=data['serving'],
            calories=data['calories'],
            protein=data['protein'],
            carbs=data['carbs'],
            fat=data['fat'],
            date=datetime.now(timezone.utc).date()
        )
        db.session.add(new_entry)
        db.session.commit()
        return jsonify({'message': 'Entry added', 'id': new_entry.id}), 201
    
    # GET today's log
    today = datetime.now(timezone.utc).date()
    entries = LogEntry.query.filter_by(user_id=current_user.id, date=today).all()
    log_list = [{
        'id': e.id, 'name': e.food_name, 'serving': e.serving,
        'calories': e.calories, 'protein': e.protein, 'carbs': e.carbs, 'fat': e.fat
    } for e in entries]
    return jsonify(log_list)

@app.route('/api/log/<int:entry_id>', methods=['DELETE'])
@login_required
def delete_log_entry(entry_id):
    entry = LogEntry.query.get(entry_id)
    if entry and entry.user_id == current_user.id:
        db.session.delete(entry)
        db.session.commit()
        return jsonify({'message': 'Entry deleted'}), 200
    abort(403, description="Unauthorized or entry not found")

@app.route('/api/weekly-summary', methods=['GET'])
@login_required
def weekly_summary():
    today = datetime.now(timezone.utc).date()
    summary = {}
    for i in range(7):
        date = today - timedelta(days=i)
        date_str = date.isoformat()
        entries = LogEntry.query.filter_by(user_id=current_user.id, date=date).all()
        totals = {
            'calories': sum(e.calories for e in entries),
            'protein': sum(e.protein for e in entries),
            'carbs': sum(e.carbs for e in entries),
            'fat': sum(e.fat for e in entries)
        }
        summary[date_str] = totals
    return jsonify(summary)

# --- SERVE FRONTEND ---
@app.route('/')
def serve_index():
    return send_from_directory(app.static_folder, 'index.html')

if __name__ == '__main__':
    with app.app_context():
        db.create_all() # Create tables if they don't exist
    app.run(debug=True, port=8000)