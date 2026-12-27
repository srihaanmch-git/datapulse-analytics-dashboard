
from flask import Flask, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)


# Database connection
def get_database_connection():
    connection = sqlite3.connect('datapulse.db')
    connection.row_factory = sqlite3.Row
    return connection


# Home API
@app.route('/')
def home():
    return jsonify({
        "message": "Welcome to DataPulse API!",
        "status": "Backend is running successfully"
    })


# Dynamic dashboard statistics from SQLite
@app.route('/api/stats')
def get_stats():
    connection = get_database_connection()

    stats = connection.execute('''
        SELECT
            SUM(amount) AS revenue,
            COUNT(*) AS orders,
            COUNT(DISTINCT customer) AS customers
        FROM orders
    ''').fetchone()

    connection.close()

    return jsonify({
        "revenue": stats['revenue'] or 0,
        "customers": stats['customers'],
        "orders": stats['orders'],
        "growth": 18.6
    })


# Get all orders from SQLite
@app.route('/api/orders')
def get_orders():
    connection = get_database_connection()

    orders = connection.execute(
        'SELECT * FROM orders ORDER BY id DESC'
    ).fetchall()

    connection.close()

    return jsonify([dict(order) for order in orders])


# Run Flask server
if __name__ == '__main__':
    app.run(debug=True, port=5000)
