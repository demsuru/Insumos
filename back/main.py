from fastapi import FastAPI, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List
from sqlalchemy import func

from fastapi.middleware.cors import CORSMiddleware
import models as models, schemas as schemas
from database import SessionLocal, engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title='Tabla de insumos')

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Permite que cualquier frontend se conecte (ideal para pruebas)
    allow_credentials=True,
    allow_methods=["*"], # Permite GET, POST, PUT, DELETE
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try: 
        yield db
    finally:
        db.close()


@app.get("/insumos", response_model=List[schemas.Insumo])
def ver_insumos(db: Session = Depends(get_db)):
    insumos = db.query(models.Insumo).all()
    return insumos

@app.get("/insumos/stock-bajo", response_model=List[schemas.Insumo])
def insumo_stock_bajo(limite: int = 10, db: Session = Depends(get_db)):
    insumos = db.query(models.Insumo).filter(
        models.Insumo.stock < limite,
        models.Insumo.activo == True
    ).all()

    return insumos

@app.post("/insumos", response_model=schemas.InsumoCreate)
def crear_inusmo(insumo: schemas.InsumoCreate, db: Session = Depends(get_db)):
    
    nuevo_insumo = models.Insumo(**insumo.model_dump())
    nuevo_insumo.activo = nuevo_insumo.stock > 0

    if nuevo_insumo.stock == 0:
        nuevo_insumo.activo = False
   
    db.add(nuevo_insumo)
    db.commit()
    db.refresh(nuevo_insumo)

    return nuevo_insumo

@app.get("/insumos/reporte", response_model=List[schemas.Insumo])
def insumo_mas_costoso(db: Session=Depends(get_db)):
    subconsulta = db.query(
        models.Insumo.categoria,
        func.max(models.Insumo.precio).label("precio_maximo")
    ).filter(models.Insumo.activo == True).group_by(models.Insumo.categoria).subquery()

    insumos = db.query(models.Insumo).join(
        subconsulta,
        (models.Insumo.categoria == subconsulta.c.categoria) &
        (models.Insumo.precio == subconsulta.c.precio_maximo)
    ).all()

    return insumos


@app.get("/insumos/{id}", response_model=schemas.Insumo)
def ver_insumo_id(id: int, db: Session = Depends(get_db)):
    insumo = db.query(models.Insumo).filter(models.Insumo.id == id).first()

    if insumo is None:
        raise HTTPException(status_code=404, detail='El insumo no existe')
    
    return insumo

@app.put("/insumos/{id}", response_model=schemas.Insumo)
def update_insumo(id: int, insumo_actualizado: schemas.InsumoUpdate, db: Session = Depends(get_db)):
    insumo_db = db.query(models.Insumo).filter(models.Insumo.id == id).first()

    if insumo_db is None:
        raise HTTPException(status_code=404, detail='El insumo no existe')
    
    datos_nuevos = insumo_actualizado.model_dump(exclude_unset=True)

    for key, value in datos_nuevos.items():
        setattr(insumo_db, key, value)

    # Solo forzamos inactivo cuando stock se queda en 0 y no se pidió explícitamente cambiar activo.
    if 'activo' not in datos_nuevos and insumo_db.stock == 0:
        insumo_db.activo = False

    db.commit()
    db.refresh(insumo_db)

    return insumo_db
    
@app.delete("/insumos/{id}")
def eliminar_insumo(id: int, db: Session = Depends(get_db)):
    insumo_db = db.query(models.Insumo).filter(models.Insumo.id == id).first()
    
    if insumo_db is None:
        raise HTTPException(status_code=404, detail='El insumo no existe')
    
    insumo_db.activo = False

    db.commit()

    return{"mensaje": f"El insumo '{insumo_db.nombre}', ha sido eliminado exitosamente" }

@app.post("/insumos/masivo", response_model=List[schemas.Insumo])
def carga_masiva(lista_insumo: List[schemas.InsumoCreate], db: Session=Depends(get_db)):
    insumos_guardados = []

    for item in lista_insumo:
        nuevo = models.Insumo(**item.model_dump())

        if nuevo.stock == 0:
            nuevo.activo = False

        db.add(nuevo)
        insumos_guardados.append(nuevo)

    db.commit()

    for nuevo in insumos_guardados:
        db.refresh(nuevo)
        
    return insumos_guardados

@app.patch("/insumo/{id}/precio", response_model=schemas.Insumo)
def actualizar_precio(id: int, nuevo_precio: float = Body(..., ge=0), db: Session =Depends(get_db)):
    insumo_db = db.query(models.Insumo).filter(models.Insumo.id == id).first()

    if insumo_db is None:
        raise HTTPException(status_code=404, detail="No existe el insumo")
    
    insumo_db.precio = nuevo_precio

    db.commit()
    db.refresh(insumo_db)

    return insumo_db

@app.get("/insumos/categoria/{categoria}", response_model=List[schemas.Insumo])
def categoria_insumo(categoria: str, db: Session=Depends(get_db)):
    insumos = db.query(models.Insumo).filter(
        models.Insumo.categoria.ilike(categoria),
        models.Insumo.activo == True
    ).all()

    return insumos





