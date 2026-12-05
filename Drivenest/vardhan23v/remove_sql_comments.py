import os

files_to_clean = [
    '/Users/vardhan/Documents/drive-nest/drive-nest.sql',
    '/Users/vardhan/Documents/drive-nest/database/schema.sql',
    '/Users/vardhan/Documents/drive-nest/database/seed.sql'
]

def remove_comments_from_sql(filepath):
    if not os.path.exists(filepath):
        return
        
    with open(filepath, 'r') as f:
        lines = f.readlines()
        
    cleaned_lines = []
    for line in lines:
        # Check if the line is purely a comment line
        if line.lstrip().startswith('--'):
            continue
            
        # Check if there is an inline comment
        # We split by ' --' or '\t--' to avoid replacing random double dashes if any existed,
        # but in our SQL, looking for '-- ' or just splitting by '--' is fine usually.
        # To be safe from matching internal strings, we'll split by ' --' or '\t--' 
        # Actually splitting by '--' is completely safe for this file as there are no '--' in data.
        if '--' in line:
            parts = line.split('--')
            cleaned_line = parts[0].rstrip() + '\n'
            # If the resulting line is just empty or whitespace, ignore it
            if cleaned_line.strip():
                cleaned_lines.append(cleaned_line)
        else:
            if line.strip():
                cleaned_lines.append(line)
            else:
                # keep empty lines that are originally empty for readability
                cleaned_lines.append('\n')

    # Remove consecutive empty lines if there's too many
    final_lines = []
    prev_empty = False
    for line in cleaned_lines:
        is_empty = (line.strip() == '')
        if is_empty and prev_empty:
            continue
        final_lines.append(line)
        prev_empty = is_empty

    with open(filepath, 'w') as f:
        f.writelines(final_lines)
    print(f"Removed comments from {os.path.basename(filepath)}")

for f in files_to_clean:
    remove_comments_from_sql(f)
