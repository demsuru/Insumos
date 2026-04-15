from pydantic import BaseModel, Field
from typing import Optional

class InsumoBase(BaseModel):
    nombre: str = Field(..., min_length=1, description="No puede estar vacío")
    categoria: str = Field(..., min_length=1)
    precio: float = Field(..., ge=0, description="Mayor o igual a cero")
    stock: int = Field(..., ge=0, description="Mayor o igual a cero")
    activo: bool = True
    

class InsumoCreate(InsumoBase):
    pass

class InsumoUpdate(BaseModel):
    nombre: Optional[str] = Field(None, min_length=1)
    categoria: Optional[str] = Field(None, min_length=1)
    precio: Optional[float] = Field(None, ge=0)
    stock: Optional[int] = Field(None, ge=0)
    activo: Optional[bool] = None
    

class Insumo(InsumoBase):
    id: int
    activo: bool

    class Config:
        from_attributes = True