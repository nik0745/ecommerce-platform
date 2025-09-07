from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, Address
from app.schemas.user import UserResponse, UserUpdate, UserPasswordUpdate, AddressCreate, AddressUpdate, AddressResponse
from app.utils.dependencies import get_current_active_user
from app.utils.auth import verify_password, get_password_hash
from typing import List

router = APIRouter()

@router.get("/profile", response_model=UserResponse)
async def get_user_profile(
    current_user: User = Depends(get_current_active_user)
):
    """Get current user profile."""
    return UserResponse.from_orm(current_user)

@router.put("/profile", response_model=UserResponse)
async def update_user_profile(
    user_data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update user profile."""
    # Update user data
    update_data = user_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(current_user, field, value)
    
    db.commit()
    db.refresh(current_user)
    
    return UserResponse.from_orm(current_user)

@router.put("/password")
async def change_password(
    password_data: UserPasswordUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Change user password."""
    # Verify current password
    if not verify_password(password_data.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )
    
    # Update password
    current_user.password_hash = get_password_hash(password_data.new_password)
    db.commit()
    
    return {"message": "Password updated successfully"}

@router.get("/addresses", response_model=List[AddressResponse])
async def get_user_addresses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get user addresses."""
    addresses = db.query(Address).filter(Address.user_id == current_user.id).all()
    return [AddressResponse.from_orm(addr) for addr in addresses]

@router.post("/addresses", response_model=AddressResponse)
async def create_address(
    address_data: AddressCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create new address."""
    # If this is the first address or marked as default, make it default
    if address_data.is_default:
        # Set all other addresses as non-default
        db.query(Address).filter(
            Address.user_id == current_user.id,
            Address.type == address_data.type
        ).update({"is_default": False})
    
    # Check if this is the first address of this type
    existing_addresses = db.query(Address).filter(
        Address.user_id == current_user.id,
        Address.type == address_data.type
    ).count()
    
    if existing_addresses == 0:
        address_data.is_default = True
    
    # Convert the address data 
    address_dict = address_data.dict()
    
    new_address = Address(
        user_id=current_user.id,
        **address_dict
    )
    
    db.add(new_address)
    db.commit()
    db.refresh(new_address)
    
    return AddressResponse.from_orm(new_address)

@router.put("/addresses/{address_id}", response_model=AddressResponse)
async def update_address(
    address_id: str,
    address_data: AddressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update address."""
    address = db.query(Address).filter(
        Address.id == address_id,
        Address.user_id == current_user.id
    ).first()
    
    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )
    
    # If setting as default, unset other defaults of same type
    if address_data.is_default:
        db.query(Address).filter(
            Address.user_id == current_user.id,
            Address.type == address.type,
            Address.id != address_id
        ).update({"is_default": False})
    
    # Update address
    update_data = address_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(address, field, value)
    
    db.commit()
    db.refresh(address)
    
    return AddressResponse.from_orm(address)

@router.delete("/addresses/{address_id}")
async def delete_address(
    address_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete address."""
    address = db.query(Address).filter(
        Address.id == address_id,
        Address.user_id == current_user.id
    ).first()
    
    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )
    
    db.delete(address)
    db.commit()
    
    return {"message": "Address deleted successfully"}
