import mysql.connector
import re

# explicitly real and distinct unsplash photo IDs for cars/SUVs
unique_urls = [
    'https://images.unsplash.com/photo-1549317661-bd32c8eb0c64?w=800',
    'https://images.unsplash.com/photo-1503376760362-e10eb8bef393?w=800',
    'https://images.unsplash.com/photo-1550355291-bbee04aaed2f?w=800',
    'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800',
    'https://images.unsplash.com/photo-1511919884224-bca54c7d0d01?w=800',
    'https://images.unsplash.com/photo-1502877338535-466e6d6cb65f?w=800',
    'https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=800',
    'https://images.unsplash.com/photo-1489824904114-8c156696e6d5?w=800',
    'https://images.unsplash.com/photo-1506015391300-51a8af0bcfea?w=800',
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800'
]

models = ['Model 13', 'Model 14', 'Model 15', 'Model 16', 'Model 17', 'Model 18', 'Model 19', 'Model 20', 'Model 21', 'Model 22']
updates = list(zip(models, unique_urls))

config = {
  'user': 'root',
  'password': 'root123',
  'host': '127.0.0.1',
  'database': 'drive_nest'
}

try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor()
    for model, url in updates:
        cursor.execute("UPDATE vehicles SET image_url = %s WHERE name = %s", (url, model))
    conn.commit()
    print("Database updated completely with unique images.")
except Exception as e:
    print(f"Error: {e}")
finally:
    if 'conn' in locals() and conn.is_connected():
        cursor.close()
        conn.close()

def update_sql_file(filename):
    with open(filename, 'r') as f:
        content = f.read()
    
    for model, url in updates:
        pattern = r"(\('" + model + r"',.*?)'https://images.unsplash.com/[^']+'"
        replacement = r"\1'" + url + "'"
        content = re.sub(pattern, replacement, content)
        
    with open(filename, 'w') as f:
        f.write(content)

update_sql_file('/Users/vardhan/Documents/drive-nest/database/seed.sql')
update_sql_file('/Users/vardhan/Documents/drive-nest/drive-nest.sql')
print("SQL files updated.")
