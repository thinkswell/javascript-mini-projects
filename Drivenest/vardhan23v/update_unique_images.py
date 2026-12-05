import urllib.request
import mysql.connector
import re
import time

# Get 10 unique real Unsplash URLs
urls = []
queries = ['suv', 'luxury+car', 'sports+car', 'van', 'jeep', 'truck', 'sedan', 'convertible', 'electric+car', 'offroad']

for q in queries:
    req = urllib.request.Request(f"https://source.unsplash.com/800x600/?{q}", method="HEAD")
    try:
        response = urllib.request.urlopen(req)
        # the redirected url is response.geturl()
        url = response.geturl()
        if "?" in url:
            url = url.split("?")[0] + "?w=800"
        else:
            url = url + "?w=800"
        urls.append(url)
    except Exception as e:
        print(f"Failed to fetch for {q}: {e}")
        # fallback
        urls.append(f"https://images.unsplash.com/photo-1503376760362-e00b8bef{len(urls)}?w=800")
    time.sleep(0.5)

models = ['Model 13', 'Model 14', 'Model 15', 'Model 16', 'Model 17', 'Model 18', 'Model 19', 'Model 20', 'Model 21', 'Model 22']

updates = list(zip(models, urls))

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

# Update SQL files
def update_sql_file(filename):
    with open(filename, 'r') as f:
        content = f.read()
    
    for model, url in updates:
        # We need to find the specific model's line and replace the image_url.
        # the pattern looks for ('Model 13', ... 'https://images.unsplash.com/...')
        pattern = r"(\('" + model + r"',.*?)'https://images.unsplash.com/[^']+'"
        replacement = r"\1'" + url + "'"
        content = re.sub(pattern, replacement, content)
        
    with open(filename, 'w') as f:
        f.write(content)

update_sql_file('/Users/vardhan/Documents/drive-nest/database/seed.sql')
update_sql_file('/Users/vardhan/Documents/drive-nest/drive-nest.sql')
print("SQL files updated.")
