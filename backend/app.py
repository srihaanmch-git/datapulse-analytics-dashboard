
from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3

from database import create_database, DATABASE_PATH

app = Flask(__name__)
CORS(app)

# Initialise database
create_database()


def get_database_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


# Home API
@app.route('/')
def home():
    return jsonify({
        "message": "Welcome to DataPulse API!",
        "status": "Backend is running successfully"
    })


# Dashboard statistics
@app.route('/api/stats', methods=['GET'])
def get_stats():
    connection = get_database_connection()

    stats = connection.execute('''
        SELECT
            COALESCE(SUM(amount), 0) AS revenue,
            COUNT(*) AS orders,
            COUNT(DISTINCT customer) AS customers
        FROM orders
        WHERE status != 'Cancelled'
    ''').fetchone()

    connection.close()

    return jsonify({
        "revenue": stats['revenue'],
        "customers": stats['customers'],
        "orders": stats['orders'],
        "growth": 18.6
    })


# Get all orders
@app.route('/api/orders', methods=['GET'])
def get_orders():
    connection = get_database_connection()

    orders = connection.execute(
        'SELECT * FROM orders ORDER BY id DESC'
    ).fetchall()

    connection.close()

    return jsonify([dict(order) for order in orders])


# Add a new order
@app.route('/api/orders', methods=['POST'])
def add_order():
    data = request.get_json(silent=True) or {}

    customer = str(data.get('customer', '')).strip()
    product = str(data.get('product', '')).strip()
    status = str(data.get('status', '')).strip()
    amount = data.get('amount')

    if not customer or not product or not status or amount is None:
        return jsonify({
            "error": "All fields are required."
        }), 400

    try:
        amount = float(amount)

        if amount <= 0:
            raise ValueError

    except (ValueError, TypeError):
        return jsonify({
            "error": "Enter a valid amount greater than zero."
        }), 400

    if status not in ['Completed', 'Pending', 'Cancelled']:
        return jsonify({
            "error": "Invalid order status."
        }), 400

    connection = get_database_connection()

    cursor = connection.execute('''
        INSERT INTO orders (customer, product, amount, status)
        VALUES (?, ?, ?, ?)
    ''', (customer, product, amount, status))

    connection.commit()

    new_order = connection.execute(
        'SELECT * FROM orders WHERE id = ?',
        (cursor.lastrowid,)
    ).fetchone()

    connection.close()

    return jsonify(dict(new_order)), 201


if __name__ == '__main__':
    app.run(debug=True, port=5002)