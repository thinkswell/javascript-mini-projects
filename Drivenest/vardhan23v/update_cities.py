import mysql.connector
import re

models = ['Model 13', 'Model 14', 'Model 15', 'Model 16', 'Model 17', 'Model 18', 'Model 19', 'Model 20', 'Model 21', 'Model 22']
indian_cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Surat']

updates = list(zip(models, indian_cities))

config = {
  'user': 'root',
  'password': 'root123',
  'host': '127.0.0.1',
  'database': 'drive_nest'
}

try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor()
    for model, city in updates:
        cursor.execute("UPDATE vehicles SET location = %s WHERE name = %s", (city, model))
    conn.commit()
    print("Database updated completely with Indian cities.")
except Exception as e:
    print(f"Error: {e}")
finally:
    if 'conn' in locals() and conn.is_connected():
        cursor.close()
        conn.close()

def update_sql_file(filename):
    with open(filename, 'r') as f:
        content = f.read()
    
    for idx, model in enumerate(models):
        city = indian_cities[idx]
        old_city = f"City{13+idx}"
        # We need to find the specific model's line and replace the old_city.
        # Format: ('Model 13', ..., 'available', 'City13', 5, 'petrol', 'automatic')
        pattern = r"(\('" + model + r"',.*?)(?:'City\d+')(?=, \d+,)"
        replacement = r"\1'" + city + "'"
        content = re.sub(pattern, replacement, content)
        
    with open(filename, 'w') as f:
        f.write(content)

update_sql_file('/Users/vardhan/Documents/drive-nest/database/seed.sql')
update_sql_file('/Users/vardhan/Documents/drive-nest/drive-nest.sql')
print("SQL files updated with Indian cities.")
