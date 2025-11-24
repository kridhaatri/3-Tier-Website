from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.schemas.user import ThemeConfigResponse, ThemeConfigUpdate
from app.models.user import ThemeConfig
from app.api.deps import get_current_admin_user

router = APIRouter()


@router.get("/", response_model=List[ThemeConfigResponse])
def get_theme_config(db: Session = Depends(get_db)):
    configs = db.query(ThemeConfig).all()
    return configs


@router.patch("/{config_key}", response_model=ThemeConfigResponse)
def update_theme_config(
    config_key: str,
    config_update: ThemeConfigUpdate,
    current_admin = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    config = db.query(ThemeConfig).filter(ThemeConfig.config_key == config_key).first()
    
    if not config:
        # Create if doesn't exist
        config = ThemeConfig(
            config_key=config_key,
            config_value=config_update.config_value
        )
        db.add(config)
    else:
        config.config_value = config_update.config_value
    
    db.commit()
    db.refresh(config)
    return config
