import re

admin_hash = "$2a$10$TPUgf3RnAlCM5WzadU3t1uxDPsts4L.oOJVfCjwtn.rCaEiBuAke."
user_hash = "$2a$10$VkzLr4eDaOwmrjvfIvi7ZOyU.sqSi.tN7.6xA0FmoqW7nw0iqMiEO"
fake_hash = "$2a$10$XQKbZ5qN5Z5Z5Z5Z5Z5Z5uK5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z"

def fix_hashes(filename):
    with open(filename, 'r') as f:
        lines = f.readlines()
        
    for i in range(len(lines)):
        if fake_hash in lines[i]:
            if "admin@drivenest.com" in lines[i]:
                lines[i] = lines[i].replace(fake_hash, admin_hash)
            else:
                lines[i] = lines[i].replace(fake_hash, user_hash)
                
    with open(filename, 'w') as f:
        f.writelines(lines)

fix_hashes('/Users/vardhan/Documents/drive-nest/database/seed.sql')
fix_hashes('/Users/vardhan/Documents/drive-nest/drive-nest.sql')
print("Seed SQL files updated with real bcrypt hashes.")
