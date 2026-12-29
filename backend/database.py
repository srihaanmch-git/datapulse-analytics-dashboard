
import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.path.join(BASE_DIR, 'datapulse.db')


def create_database():
    connection = sqlite3.connect(DATABASE_PATH)
    cursor = connection.cursor()

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer TEXT NOT NULL,
            product TEXT NOT NULL,
            amount REAL NOT NULL,
            status TEXT NOT NULL
        )
    ''')

    cursor.execute('SELECT COUNT(*) FROM orders')

    if cursor.fetchone()[0] == 0:
        sample_orders = [
            ('James Wilson', 'Laptop', 850, 'Completed'),
            ('Sarah Johnson', 'Smartphone', 620, 'Pending'),
            ('Michael Brown', 'Headphones', 120, 'Completed'),
            ('Emily Davis', 'Keyboard', 75, 'Cancelled')
        ]

        cursor.executemany('''
            INSERT INTO orders (customer, product, amount, status)
            VALUES (?, ?, ?, ?)
        ''', sample_orders)

    connection.commit()
    connection.close()


if __name__ == '__main__':
    create_database()
    print('DataPulse database created successfully!')
