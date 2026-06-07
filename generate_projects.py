import json
import os
import shutil
from pathlib import Path
import datetime
import pathlib

# Paths
BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "static" / "data.json"
PROJECTS_SRC_DIR = BASE_DIR / "projects"
CONTENT_DIR = BASE_DIR / "content" / "projects"
STATIC_PROJECTS_DIR = BASE_DIR / "static" / "projects"

def main():
    if not DATA_FILE.exists():
        print(f"Data file not found: {DATA_FILE}")
        return

    with open(DATA_FILE, "r") as f:
        data = json.load(f)

    projects = data.get("projects", [])

    # Clean public directory to prevent lock issues
    public_dir = BASE_DIR / "public"
    if public_dir.exists():
        print(f"Cleaning public directory: {public_dir}")
        try:
            shutil.rmtree(public_dir)
        except Exception as e:
            print(f"Warning: Failed to clean public directory. Reason: {e}")
    
    if not CONTENT_DIR.exists():
        CONTENT_DIR.mkdir(parents=True)
        
    if not STATIC_PROJECTS_DIR.exists():
        STATIC_PROJECTS_DIR.mkdir(parents=True)

    for project in projects:
        folder_name = project.get("folder")
        title = project.get("title")
        image_path = project.get("image") # e.g. projects/knife/knife-thumb.avif
        paragraphs = []
        for paragraph in project.get("paragraphs", []):
            paragraphs.append(paragraph)
        
        if not folder_name:
            continue

        print(f"Processing {title} ({folder_name})...")
        
        # Source directory for assets
        src_dir = PROJECTS_SRC_DIR / folder_name
        # Target directory in content (for md)
        dest_content_dir = CONTENT_DIR / folder_name
        # Target directory in static (for images)
        dest_static_dir = STATIC_PROJECTS_DIR / folder_name
        
        if not dest_content_dir.exists():
            dest_content_dir.mkdir()
            
        if not dest_static_dir.exists():
            dest_static_dir.mkdir()

        # Move assets to static
        if src_dir.exists():
            for item in src_dir.iterdir():
                if item.is_file():
                    # Copy images to static
                    # if item.suffix.lower() in ['.jpg', '.jpeg', '.png', '.avif', '.gif', '.svg']:
                    if item.suffix.lower() in ['.avif', '.svg', '.webp', '.mp4', '.webm', '.mov']:
                        dest_file = dest_static_dir / item.name
                        if not dest_file.exists():
                            shutil.copy2(item, dest_file)
                            print(f"  Copied {item.name} to static")
        
        # Create index.md
        project_file = dest_content_dir / "index.md"
        # Always overwrite to fix errors

        # Determine header image
        header_image = ""
        if image_path:
            header_image = Path(image_path).name
        
        # Find other pictures and videos in static dir
        pictures = []
        videos = []
        if dest_static_dir.exists():
            for item in dest_static_dir.iterdir():
                if item.name != header_image:
                    if item.suffix.lower() in ['.avif', '.svg', '.webp']:
                        pictures.append(f"/projects/{folder_name}/{item.name}")
                    elif item.suffix.lower() in ['.mp4', '.webm', '.mov']:
                        videos.append(f"/projects/{folder_name}/{item.name}")

        # Create markdown content
        safe_title = title.replace('"', '\\"')
        # Use description if available, otherwise empty
        description = project.get("description", "")
        safe_description = description.replace('"', '\\"')
        
        # Use paragraphs from json if available, otherwise use description as single paragraph
        paragraphs = project.get("paragraphs", [])
        if not paragraphs and description:
            paragraphs = [description]

        safe_paragraphs = []
        for paragraph in paragraphs:
            safe_paragraphs.append(paragraph.replace('"', '\\"'))
        
        # Header image path
        header_image_path = ""
        if header_image:
             header_image_path = f"/projects/{folder_name}/{header_image}"

        # Embed link
        embed_link = project.get("embed", "")
        if embed_link:
            # Simple YouTube conversion
            if "youtu.be/" in embed_link:
                vid_id = embed_link.split("youtu.be/")[1].split("?")[0]
                embed_link = f"https://www.youtube.com/embed/{vid_id}"
            elif "youtube.com/watch?v=" in embed_link:
                vid_id = embed_link.split("v=")[1].split("&")[0]
                embed_link = f"https://www.youtube.com/embed/{vid_id}"

        # GitHub URL (optional)
        github_url = project.get("github_url", "")

        md_content = f"""---
title: "{safe_title}"
description: "{safe_description}"
date: 2025-11-26
draft: false

header_image: "{header_image_path}"
embed_link: "{embed_link}"
github_url: "{github_url}"

paragraphs:
"""
        for p in safe_paragraphs:
            md_content += f"  - \"{p}\"\n"

        md_content += "\npictures:"
        if not pictures:
            md_content += " []\n"
        else:
            md_content += "\n"
            for pic in pictures:
                md_content += f"  - \"{pic}\"\n"

        md_content += "\nvideos:"
        if not videos:
            md_content += " []\n"
        else:
            md_content += "\n"
            for vid in videos:
                md_content += f"  - \"{vid}\"\n"

        md_content += """
materials: []
---
"""
     # Write the file
        with open(project_file, "w", encoding="utf-8") as f:
            f.write(md_content)
        
        print(f"Generated {project_file}")

    generate_sitemap(projects)

def generate_sitemap(projects):
    sitemap_path = pathlib.Path("static/sitemap.xml")
    base_url = "https://gabe.halste.ad"
    today = datetime.date.today().isoformat()
    
    static_pages = [
        ("", "1.0"),
        ("about", "0.8"),
        ("projects", "0.9"),
        ("contact", "0.8")
    ]
    
    xml_content = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    
    # Add static pages
    for page, priority in static_pages:
        url = f"{base_url}/{page}" if page else base_url
        xml_content.append(f"""  <url>
    <loc>{url}</loc>
    <lastmod>{today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>{priority}</priority>
  </url>""")

    # Add project pages
    for project in projects:
        folder = project.get("folder")
        if folder:
            url = f"{base_url}/projects/{folder}"
            xml_content.append(f"""  <url>
    <loc>{url}</loc>
    <lastmod>{today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>""")
            
    xml_content.append('</urlset>')
    
    with open(sitemap_path, "w", encoding="utf-8") as f:
        f.write("\n".join(xml_content))
    
    print(f"Generated sitemap.xml with {len(static_pages) + len(projects)} URLs")

if __name__ == "__main__":
    main()
