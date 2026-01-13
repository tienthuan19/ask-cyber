import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from db import get_connection

app = Flask(__name__)
CORS(app)

# LOGIN API - Classic SQL Injection
@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    username = data.get("username")
    password = data.get("password")
    mode = data.get("mode")  # vulnerable | secure

    conn = get_connection()
    cur = conn.cursor()

    try:
        if mode == "vulnerable":
            # Vulnerable query - SQL Injection possible
            query = f"""
                SELECT * FROM users
                WHERE username = '{username}' AND password = '{password}'
            """
            cur.execute(query)

        else:
            # Secure query - Prepared statements
            query = """
                SELECT * FROM users
                WHERE username = %s AND password = %s
            """
            cur.execute(query, (username, password))

        user = cur.fetchone()

        if user:
            return jsonify({
                "success": True, 
                "message": "Login successful",
                "user": {"username": user[1]}
            })
        else:
            return jsonify({
                "success": False, 
                "message": "Invalid credentials"
            })

    except Exception as e:
        if mode == "vulnerable":
            # Leak error for educational purposes
            return jsonify({
                "success": False, 
                "error": str(e),
                "message": "Database error occurred"
            })
        else:
            return jsonify({
                "success": False, 
                "message": "Invalid credentials"
            })

    finally:
        cur.close()
        conn.close()


# SEARCH API - Union-based SQL Injection
@app.route("/api/search", methods=["GET"])
def search():
    keyword = request.args.get("q")  # Changed from 'keyword' to 'q'
    mode = request.args.get("mode")

    conn = get_connection()
    cur = conn.cursor()

    try:
        if mode == "vulnerable":
            # Vulnerable query - Union-based SQL Injection possible
            query = f"""
                SELECT name, price FROM products
                WHERE name LIKE '%{keyword}%'
            """
            cur.execute(query)

        else:
            # Secure query - Prepared statements
            query = """
                SELECT name, price FROM products
                WHERE name LIKE %s
            """
            cur.execute(query, (f"%{keyword}%",))

        rows = cur.fetchall()
        result = [{"name": r[0], "price": r[1]} for r in rows]

        return jsonify({
            "success": True, 
            "data": result,
            "query": keyword,
            "mode": mode
        })

    except Exception as e:
        if mode == "vulnerable":
            # Leak error message
            return jsonify({
                "success": False, 
                "error": str(e),
                "query": keyword,
                "mode": mode
            })
        else:
            return jsonify({
                "success": False, 
                "error": "Search failed",
                "query": keyword,
                "mode": mode
            })

    finally:
        cur.close()
        conn.close()


# ATTACK DEMO API - Error-based SQL Injection
@app.route("/api/attack", methods=["POST"])
def attack():
    payload = request.json.get("payload")
    mode = request.json.get("mode")

    conn = get_connection()
    cur = conn.cursor()

    try:
        if mode == "vulnerable":
            # Vulnerable query - Error-based SQL Injection
            query = f"""
                SELECT * FROM users WHERE username = '{payload}'
            """
            cur.execute(query)
            data = cur.fetchall()
            return jsonify({
                "success": True, 
                "data": data,
                "payload": payload
            })

        else:
            # Secure query
            query = """
                SELECT * FROM users WHERE username = %s
            """
            cur.execute(query, (payload,))
            data = cur.fetchall()
            return jsonify({
                "success": True, 
                "data": data,
                "payload": payload
            })

    except Exception as e:
        if mode == "vulnerable":
            # Leak detailed error
            return jsonify({
                "success": False, 
                "error": str(e),
                "payload": payload
            })
        else:
            return jsonify({
                "success": False, 
                "error": "Invalid input",
                "payload": payload
            })

    finally:
        cur.close()
        conn.close()


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=True, port=port)