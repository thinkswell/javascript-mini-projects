import mysql.connector

# MySQL configuration
config = {
  'user': 'root',
  'password': 'root123',
  'host': '127.0.0.1',
  'database': 'drive_nest'
}

updates = [
    ('Model 13', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800'),
    ('Model 16', 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800'),
    ('Model 22', 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800'),
    ('Model 14', 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800'),
    ('Model 15', 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800'),
    ('Model 17', 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800'),
    ('Model 18', 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800'),
    ('Model 21', 'https://images.unsplash.com/photo-1619405399517-d7fce0f13302?w=800'),
    ('Model 19', 'https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=800'),
    ('Model 20', 'https://images.unsplash.com/photo-1552889762-3e7e6f9e0e8e?w=800')
]

try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor()
    for model, url in updates:
        cursor.execute("UPDATE vehicles SET image_url = %s WHERE name = %s", (url, model))
    conn.commit()
    print("Database updated successfully.")
except Exception as e:
    print(f"Error: {e}")
finally:
    if 'conn' in locals() and conn.is_connected():
        cursor.close()
        conn.close()

import re

def update_file(filename):
    with open(filename, 'r') as f:
        content = f.read()
    
    for model, url in updates:
        pattern = r"(\('" + model + r"',.*?)'https://images.unsplash.com/photo-1590362891991-f776e747a588\?w=800'"
        replacement = r"\1'" + url + "'"
        content = re.sub(pattern, replacement, content)
        
    with open(filename, 'w') as f:
        f.write(content)
    print(f"File {filename} updated successfully.")

update_file('/Users/vardhan/Documents/drive-nest/database/seed.sql')
update_file('/Users/vardhan/Documents/drive-nest/drive-nest.sql')
