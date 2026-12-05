import mysql.connector
import bcrypt
import re

admin_pwd = b"admin123"
user_pwd = b"user123"

# Generate proper hashes safely in Python
admin_hash_bytes = bcrypt.hashpw(admin_pwd, bcrypt.gensalt(10))
user_hash_bytes = bcrypt.hashpw(user_pwd, bcrypt.gensalt(10))

admin_hash_str = admin_hash_bytes.decode('utf-8')
user_hash_str = user_hash_bytes.decode('utf-8')

print("Generated Admin Hash:", admin_hash_str)
print("Generated User Hash:", user_hash_str)

config = {
  'user': 'root',
  'password': 'root123',
  'host': '127.0.0.1',
  'database': 'drive_nest'
}

# Safely update the live database
try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor()
    cursor.execute("UPDATE users SET password_hash = %s WHERE role = 'admin'", (admin_hash_str,))
    cursor.execute("UPDATE users SET password_hash = %s WHERE role != 'admin'", (user_hash_str,))
    conn.commit()
    print("MySQL Database updated with correct bcrypt hashes safely.")
except Exception as e:
    print(f"Error DB: {e}")
finally:
    if 'conn' in locals() and conn.is_connected():
        cursor.close()
        conn.close()

# Safely repair the SQL backup files
files = ['/Users/vardhan/Documents/drive-nest/database/seed.sql', '/Users/vardhan/Documents/drive-nest/drive-nest.sql']

# The corrupted hash in the files from my previous bad script replacing was a mangled string.
# Actually, the python script earlier did: lines[i].replace(fake_hash, admin_hash).
# The admin_hash string literal there was "$2a$10$TPUgf3RnAlCM5WzadU3t1uxDPsts4L.oOJVfCjwtn.rCaEiBuAke."
# Let's cleanly replace ALL password hashes in the SQL files that match any "$2a$10$..." with the new ones.
# Or better, just locate the INSERTS and replace the second parameter.

def update_sql_file(filename):
    with open(filename, 'r') as f:
        content = f.read()

    # Find the chunk of INSERT INTO users (...) VALUES (...)
    # Replace the admin hash string:
    content = re.sub(r"\('admin@drivenest\.com', '[^']+',", f"('admin@drivenest.com', '{admin_hash_str}',", content)
    
    # Replace all other users' hashes (users inserted after the first)
    # The users start with customer1@drivenest.com, jane@example.com etc., so any match for $2a$10$ that is NOT admin...
    # The easiest is just finding all bcrypt hashes in the users inserts.
    # Note: the python re.sub can just match the "$2a$10$..." string pattern everywhere.
    content = re.sub(r"'\$2a\$10\$[^']+'", f"'{user_hash_str}'", content)
    
    # But wait, now the admin hash is ALSO user_hash_str. Let's re-apply the admin hash correctly:
    content = re.sub(r"\('admin@drivenest\.com', '[^']+',", f"('admin@drivenest.com', '{admin_hash_str}',", content)

    with open(filename, 'w') as f:
        f.write(content)
        print(f"Repaired {filename}")

update_sql_file('/Users/vardhan/Documents/drive-nest/database/seed.sql')
update_sql_file('/Users/vardhan/Documents/drive-nest/drive-nest.sql')
