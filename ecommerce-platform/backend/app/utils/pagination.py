from sqlalchemy.orm import Query
from typing import Dict, Any, List
import math

def paginate_query(query: Query, page: int = 1, limit: int = 20) -> Dict[str, Any]:
    """
    Paginate a SQLAlchemy query and return results with pagination metadata.
    
    Args:
        query: SQLAlchemy query object
        page: Page number (1-indexed)
        limit: Number of items per page
        
    Returns:
        Dictionary containing data, total count, and pagination info
    """
    # Calculate offset
    offset = (page - 1) * limit
    
    # Get total count before applying limit/offset
    total = query.count()
    
    # Apply pagination
    items = query.offset(offset).limit(limit).all()
    
    # Calculate pagination metadata
    total_pages = math.ceil(total / limit) if total > 0 else 0
    has_next = page < total_pages
    has_prev = page > 1
    
    return {
        "data": items,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": total_pages,
        "has_next": has_next,
        "has_prev": has_prev
    }

def create_pagination_response(
    items: List[Any], 
    total: int, 
    page: int, 
    limit: int
) -> Dict[str, Any]:
    """
    Create a pagination response from a list of items.
    
    Args:
        items: List of items for current page
        total: Total number of items
        page: Current page number
        limit: Items per page
        
    Returns:
        Dictionary containing data and pagination metadata
    """
    total_pages = math.ceil(total / limit) if total > 0 else 0
    has_next = page < total_pages
    has_prev = page > 1
    
    return {
        "data": items,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": total_pages,
        "has_next": has_next,
        "has_prev": has_prev
    }
