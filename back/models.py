from sqlalchemy import Column, Integer, String, Float, Boolean, CheckConstraint
from database import Base

#Aca para el id podria usar uuid, usar una llave unica para asi tener mas
#seguridad etctec but dejemos esto simple por ahora

class Insumo(Base):
    __tablename__ = "insumos"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False)
    categoria = Column(String, nullable=False)
    precio = Column(Float, nullable=False)
    stock = Column(Integer, nullable=False)
    activo = Column(Boolean, nullable=False)

    __table_args__ = (
        CheckConstraint('precio >= 0', name='check_precio_positivo'),
        CheckConstraint('stock >= 0', name='check_stock_positivo'),
    )


