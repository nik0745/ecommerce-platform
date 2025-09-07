import os
import uuid
import aiofiles
from fastapi import UploadFile, HTTPException, status
from pathlib import Path
from PIL import Image
from app.core.config import settings
from typing import Optional

async def upload_file(file: UploadFile, folder: str = "general") -> str:
    """Upload file to local storage."""
    # Validate file type
    if not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only image files are allowed"
        )
    
    # Validate file size
    file_size = 0
    content = await file.read()
    file_size = len(content)
    
    if file_size > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size too large"
        )
    
    # Validate file extension
    file_extension = Path(file.filename).suffix.lower()
    if file_extension not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File type not allowed"
        )
    
    # Create upload directory
    upload_path = Path(settings.UPLOAD_DIR) / folder
    upload_path.mkdir(parents=True, exist_ok=True)
    
    # Generate unique filename
    file_id = str(uuid.uuid4())
    filename = f"{file_id}{file_extension}"
    file_path = upload_path / filename
    
    try:
        # Save file
        async with aiofiles.open(file_path, "wb") as f:
            await f.write(content)
        
        # Optimize image if it's an image
        if file_extension in ['.jpg', '.jpeg', '.png', '.webp']:
            await optimize_image(file_path)
        
        # Return relative URL
        return f"/uploads/{folder}/{filename}"
        
    except Exception as e:
        # Clean up file if there was an error
        if file_path.exists():
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"File upload failed: {str(e)}"
        )

async def delete_file(file_url: str) -> bool:
    """Delete file from storage."""
    try:
        # Convert URL to file path
        if file_url.startswith('/uploads/'):
            file_path = Path(settings.UPLOAD_DIR) / file_url[9:]  # Remove '/uploads/'
            
            if file_path.exists():
                os.remove(file_path)
                return True
        
        return False
        
    except Exception:
        return False

async def optimize_image(file_path: Path, quality: int = 85, max_width: int = 1200) -> None:
    """Optimize image file."""
    try:
        with Image.open(file_path) as img:
            # Convert to RGB if necessary
            if img.mode in ('RGBA', 'P'):
                img = img.convert('RGB')
            
            # Resize if too large
            if img.width > max_width:
                ratio = max_width / img.width
                new_height = int(img.height * ratio)
                img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)
            
            # Save with optimization
            img.save(file_path, optimize=True, quality=quality)
            
    except Exception:
        # If optimization fails, keep original file
        pass

def get_file_info(file_path: str) -> Optional[dict]:
    """Get file information."""
    try:
        path = Path(file_path)
        if path.exists():
            stat = path.stat()
            return {
                "size": stat.st_size,
                "created": stat.st_ctime,
                "modified": stat.st_mtime,
                "extension": path.suffix.lower(),
                "name": path.name
            }
        return None
    except Exception:
        return None
