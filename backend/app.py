
from flask import Flask, jsonify
from flask_cors import CORS
import sqlite3
import os
from database import create_database, DATABASE_PATH

app = Flask(__name__)
CORS(app)

# Automatically create database and demo records on startup
create_database()


def get_database_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


@app.route('/')
def home():
    return jsonify({
        "message": "Welcome to DataPulse API!",
        "status": "Backend is running successfully"
    })


@app.route('/api/stats')
def get_stats():
    connection = get_database_connection()

    stats = connection.execute('''
        SELECT
            COALESCE(SUM(amount), 0) AS revenue,
            COUNT(*) AS orders,
            COUNT(DISTINCT customer) AS customers
        FROM orders
    ''').fetchone()

    connection.close()

    return jsonify({
        "revenue": stats['revenue'],
        "customers": stats['customers'],
        "orders": stats['orders'],
        "growth": 18.6
    })


@app.route('/api/orders')
def get_orders():
    connection = get_database_connection()

    orders = connection.execute(
        'SELECT * FROM orders ORDER BY id DESC'
    ).fetchall()

    connection.close()

    return jsonify([dict(order) for order in orders])


if __name__ == '__main__':
    app.run(debug=True, port=5000)
