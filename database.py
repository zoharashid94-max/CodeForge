
import sqlite3
from pathlib import Path

DATABASE_PATH = Path(__file__).resolve().parent / "codeforge.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS problems (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                difficulty TEXT NOT NULL,
                category TEXT NOT NULL,
                description TEXT NOT NULL
            )
            """
        )


if __name__ == "__main__":
    initialize_database()
    print("CodeForge database initialized successfully!")
