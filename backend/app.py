import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta

import database

app = Flask(__name__)

# Configuration
app.config['JWT_SECRET_KEY'] = 'universite-final-projesi-gizli-anahtar-2026'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=7)

# Enable CORS for all routes and origins
CORS(app, resources={r"/api/*": {"origins": "*"}})
jwt = JWTManager(app)

# Ensure database is initialized
with app.app_context():
    try:
        database.init_db()
    except Exception as e:
        print(f"Database initialization error: {e}")

# Helper to check if user is admin
def is_admin(user_id):
    user = database.query_db("SELECT role FROM users WHERE id = ?", (user_id,), one=True)
    return user and user['role'] == 'admin'

# Helper to check and award achievements
def check_and_award_achievements(user_id):
    new_achievements = []
    
    # 1. "İlk Analiz" Achievement
    sim_count_row = database.query_db("SELECT COUNT(*) as count FROM simulations WHERE user_id = ?", (user_id,), one=True)
    sim_count = sim_count_row['count'] if sim_count_row else 0
    
    if sim_count >= 1:
        # Check if already earned
        earned = database.query_db(
            "SELECT id FROM achievements WHERE user_id = ? AND achievement_name = ?",
            (user_id, 'İlk Analiz'), one=True
        )
        if not earned:
            database.execute_db(
                "INSERT INTO achievements (user_id, achievement_name) VALUES (?, ?)",
                (user_id, 'İlk Analiz')
            )
            new_achievements.append('İlk Analiz')
            
    # 2. "10 Analiz Tamamlandı" Achievement
    if sim_count >= 10:
        earned = database.query_db(
            "SELECT id FROM achievements WHERE user_id = ? AND achievement_name = ?",
            (user_id, '10 Analiz Tamamlandı'), one=True
        )
        if not earned:
            database.execute_db(
                "INSERT INTO achievements (user_id, achievement_name) VALUES (?, ?)",
                (user_id, '10 Analiz Tamamlandı')
            )
            new_achievements.append('10 Analiz Tamamlandı')

    # 3. "Bütçe Ustası" Achievement (Earned if user saves a simulation with budget >= 10000)
    high_budget_row = database.query_db(
        "SELECT id FROM simulations WHERE user_id = ? AND budget >= 10000 LIMIT 1",
        (user_id,), one=True
    )
    if high_budget_row:
        earned = database.query_db(
            "SELECT id FROM achievements WHERE user_id = ? AND achievement_name = ?",
            (user_id, 'Bütçe Ustası'), one=True
        )
        if not earned:
            database.execute_db(
                "INSERT INTO achievements (user_id, achievement_name) VALUES (?, ?)",
                (user_id, 'Bütçe Ustası')
            )
            new_achievements.append('Bütçe Ustası')

    # Note: "Mikro İktisat Uzmanı" is awarded directly in the quiz route if score >= 80

    return new_achievements


# ================= AUTHENTICATION ENDPOINTS =================

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    if not username or not email or not password:
        return jsonify({'message': 'Lütfen tüm alanları doldurun.'}), 400

    hashed_pw = generate_password_hash(password)

    try:
        user_id = database.execute_db(
            "INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, 'user')",
            (username, email, hashed_pw)
        )
        access_token = create_access_token(identity=str(user_id))
        return jsonify({
            'message': 'Kayıt başarıyla tamamlandı.',
            'access_token': access_token,
            'user': {
                'id': user_id,
                'username': username,
                'email': email,
                'role': 'user'
            }
        }), 201
    except sqlite3.IntegrityError as e:
        # Check if username or email already exists
        if 'username' in str(e):
            return jsonify({'message': 'Bu kullanıcı adı zaten alınmış.'}), 400
        elif 'email' in str(e):
            return jsonify({'message': 'Bu e-posta adresi zaten kullanımda.'}), 400
        else:
            return jsonify({'message': 'Kayıt sırasında bir hata oluştu.'}), 400


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({'message': 'Lütfen kullanıcı adı ve şifrenizi girin.'}), 400

    user = database.query_db("SELECT * FROM users WHERE username = ?", (username,), one=True)

    if not user or not check_password_hash(user['password_hash'], password):
        return jsonify({'message': 'Geçersiz kullanıcı adı veya şifre.'}), 401

    access_token = create_access_token(identity=str(user['id']))
    return jsonify({
        'message': 'Giriş başarılı.',
        'access_token': access_token,
        'user': {
            'id': user['id'],
            'username': user['username'],
            'email': user['email'],
            'role': user['role']
        }
    }), 200


@app.route('/api/auth/profile', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = database.query_db("SELECT id, username, email, role, created_at FROM users WHERE id = ?", (user_id,), one=True)
    if not user:
        return jsonify({'message': 'Kullanıcı bulunamadı.'}), 404
        
    achievements = database.query_db("SELECT achievement_name, earned_at FROM achievements WHERE user_id = ?", (user_id,))
    quiz_results = database.query_db("SELECT score, total_questions, correct_answers, created_at FROM quiz_results WHERE user_id = ? ORDER BY created_at DESC", (user_id,))
    simulations_count = database.query_db("SELECT COUNT(*) as count FROM simulations WHERE user_id = ?", (user_id,), one=True)

    return jsonify({
        'user': user,
        'achievements': achievements,
        'quiz_results': quiz_results,
        'simulations_count': simulations_count['count'] if simulations_count else 0
    }), 200


@app.route('/api/auth/profile/password', methods=['PUT'])
@jwt_required()
def change_password():
    user_id = get_jwt_identity()
    data = request.get_json()
    old_password = data.get('old_password')
    new_password = data.get('new_password')

    if not old_password or not new_password:
        return jsonify({'message': 'Lütfen eski ve yeni şifrenizi girin.'}), 400

    user = database.query_db("SELECT password_hash FROM users WHERE id = ?", (user_id,), one=True)
    if not user or not check_password_hash(user['password_hash'], old_password):
        return jsonify({'message': 'Eski şifre hatalı.'}), 400

    hashed_pw = generate_password_hash(new_password)
    database.execute_db("UPDATE users SET password_hash = ? WHERE id = ?", (hashed_pw, user_id))

    return jsonify({'message': 'Şifreniz başarıyla güncellendi.'}), 200


# ================= SIMULATION ENDPOINTS =================

@app.route('/api/simulations', methods=['GET'])
@jwt_required()
def get_simulations():
    user_id = get_jwt_identity()
    simulations = database.query_db(
        "SELECT id, name, budget, product_x_price, product_y_price, alpha, beta, result, created_at FROM simulations WHERE user_id = ? ORDER BY created_at DESC",
        (user_id,)
    )
    # Parse the json string back to dictionary for each simulation
    for sim in simulations:
        sim['result'] = json.loads(sim['result'])
    return jsonify(simulations), 200


@app.route('/api/simulations', methods=['POST'])
@jwt_required()
def save_simulation():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    name = data.get('name')
    budget = data.get('budget')
    px = data.get('product_x_price')
    py = data.get('product_y_price')
    alpha = data.get('alpha', 0.5)
    beta = data.get('beta', 0.5)
    result = data.get('result') # Must be a dictionary/object

    if not name or budget is None or px is None or py is None or result is None:
        return jsonify({'message': 'Eksik parametre girdiniz.'}), 400

    result_str = json.dumps(result)
    
    sim_id = database.execute_db(
        "INSERT INTO simulations (user_id, name, budget, product_x_price, product_y_price, alpha, beta, result) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (user_id, name, budget, px, py, alpha, beta, result_str)
    )
    
    # Check achievements
    new_achievements = check_and_award_achievements(user_id)
    
    return jsonify({
        'message': 'Analiz başarıyla kaydedildi.',
        'simulation_id': sim_id,
        'new_achievements': new_achievements
    }), 201


@app.route('/api/simulations/<int:sim_id>', methods=['DELETE'])
@jwt_required()
def delete_simulation(sim_id):
    user_id = get_jwt_identity()
    
    # Verify owner
    sim = database.query_db("SELECT user_id FROM simulations WHERE id = ?", (sim_id,), one=True)
    if not sim:
        return jsonify({'message': 'Analiz bulunamadı.'}), 404
        
    if str(sim['user_id']) != str(user_id):
        # Allow admin to delete too
        if not is_admin(user_id):
            return jsonify({'message': 'Bu işlem için yetkiniz yok.'}), 403

    database.execute_db("DELETE FROM simulations WHERE id = ?", (sim_id,))
    return jsonify({'message': 'Analiz silindi.'}), 200


# ================= QUIZ ENDPOINTS =================

@app.route('/api/quiz', methods=['POST'])
@jwt_required()
def submit_quiz_score():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    score = data.get('score')
    correct_answers = data.get('correct_answers')
    total_questions = data.get('total_questions', 10)

    if score is None or correct_answers is None:
        return jsonify({'message': 'Skor ve doğru cevap sayısı gereklidir.'}), 400

    database.execute_db(
        "INSERT INTO quiz_results (user_id, score, total_questions, correct_answers) VALUES (?, ?, ?, ?)",
        (user_id, score, total_questions, correct_answers)
    )
    
    new_achievements = []
    # Award "Mikro İktisat Uzmanı" if score is >= 80%
    if score >= 80:
        earned = database.query_db(
            "SELECT id FROM achievements WHERE user_id = ? AND achievement_name = ?",
            (user_id, 'Mikro İktisat Uzmanı'), one=True
        )
        if not earned:
            database.execute_db(
                "INSERT INTO achievements (user_id, achievement_name) VALUES (?, ?)",
                (user_id, 'Mikro İktisat Uzmanı')
            )
            new_achievements.append('Mikro İktisat Uzmanı')

    return jsonify({
        'message': 'Quiz sonucu başarıyla kaydedildi.',
        'new_achievements': new_achievements
    }), 201


@app.route('/api/quiz', methods=['GET'])
@jwt_required()
def get_quiz_history():
    user_id = get_jwt_identity()
    results = database.query_db(
        "SELECT id, score, total_questions, correct_answers, created_at FROM quiz_results WHERE user_id = ? ORDER BY created_at DESC",
        (user_id,)
    )
    return jsonify(results), 200


# ================= ANNOUNCEMENTS ENDPOINTS =================

@app.route('/api/announcements', methods=['GET'])
def get_announcements():
    announcements = database.query_db("SELECT * FROM announcements ORDER BY created_at DESC")
    return jsonify(announcements), 200


# ================= ACHIEVEMENTS ENDPOINTS =================

@app.route('/api/achievements', methods=['GET'])
@jwt_required()
def get_user_achievements():
    user_id = get_jwt_identity()
    achievements = database.query_db("SELECT achievement_name, earned_at FROM achievements WHERE user_id = ?", (user_id,))
    return jsonify(achievements), 200


# ================= ADMIN PANEL ENDPOINTS =================

@app.route('/api/admin/stats', methods=['GET'])
@jwt_required()
def get_admin_stats():
    user_id = get_jwt_identity()
    if not is_admin(user_id):
        return jsonify({'message': 'Bu işlem için admin yetkisi gereklidir.'}), 403

    users_count = database.query_db("SELECT COUNT(*) as count FROM users WHERE role = 'user'", one=True)
    simulations_count = database.query_db("SELECT COUNT(*) as count FROM simulations", one=True)
    quiz_avg = database.query_db("SELECT AVG(score) as avg FROM quiz_results", one=True)
    achievements_count = database.query_db("SELECT COUNT(*) as count FROM achievements", one=True)
    
    # Active users (users who saved at least one simulation or took a quiz)
    active_users = database.query_db(
        "SELECT COUNT(DISTINCT id) as count FROM users WHERE id IN (SELECT DISTINCT user_id FROM simulations UNION SELECT DISTINCT user_id FROM quiz_results)",
        one=True
    )

    return jsonify({
        'total_users': users_count['count'] if users_count else 0,
        'total_simulations': simulations_count['count'] if simulations_count else 0,
        'average_quiz_score': round(quiz_avg['avg'], 2) if quiz_avg and quiz_avg['avg'] is not None else 0,
        'total_achievements': achievements_count['count'] if achievements_count else 0,
        'active_users': active_users['count'] if active_users else 0
    }), 200


@app.route('/api/admin/users', methods=['GET'])
@jwt_required()
def get_admin_users():
    user_id = get_jwt_identity()
    if not is_admin(user_id):
        return jsonify({'message': 'Bu işlem için admin yetkisi gereklidir.'}), 403

    users = database.query_db(
        """
        SELECT u.id, u.username, u.email, u.role, u.created_at, 
               (SELECT COUNT(*) FROM simulations WHERE user_id = u.id) as simulations_count,
               (SELECT MAX(score) FROM quiz_results WHERE user_id = u.id) as max_quiz_score
        FROM users u ORDER BY u.created_at DESC
        """
    )
    return jsonify(users), 200


@app.route('/api/admin/announcements', methods=['POST'])
@jwt_required()
def create_announcement():
    user_id = get_jwt_identity()
    if not is_admin(user_id):
        return jsonify({'message': 'Bu işlem için admin yetkisi gereklidir.'}), 403

    data = request.get_json()
    title = data.get('title')
    content = data.get('content')

    if not title or not content:
        return jsonify({'message': 'Başlık ve içerik gereklidir.'}), 400

    ann_id = database.execute_db(
        "INSERT INTO announcements (title, content) VALUES (?, ?)",
        (title, content)
    )
    return jsonify({
        'message': 'Duyuru başarıyla yayınlandı.',
        'announcement_id': ann_id
    }), 201


@app.route('/api/admin/announcements/<int:ann_id>', methods=['DELETE'])
@jwt_required()
def delete_announcement(ann_id):
    user_id = get_jwt_identity()
    if not is_admin(user_id):
        return jsonify({'message': 'Bu işlem için admin yetkisi gereklidir.'}), 403

    database.execute_db("DELETE FROM announcements WHERE id = ?", (ann_id,))
    return jsonify({'message': 'Duyuru başarıyla silindi.'}), 200


# Start Server
if __name__ == '__main__':
    # Make sure app runs on port 5000 by default
    app.run(debug=True, port=5000)
