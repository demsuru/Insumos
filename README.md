# Sistema de Inventario de Insumos

Aplicación fullstack para gestionar el inventario de insumos de un negocio. Permite crear, editar, desactivar y buscar productos, con alertas de stock bajo y reportes por categoría.

## Tecnologías

**Backend**
- Python 3 + FastAPI
- SQLAlchemy (ORM)
- SQLite
- Pydantic (validación de datos)

**Frontend**
- HTML5, CSS3, JavaScript vanilla (sin frameworks)

## Funcionalidades

- CRUD completo de insumos
- Baja lógica (soft delete): los insumos se desactivan, no se eliminan
- Reactivación de insumos con stock disponible
- Alerta de stock bajo (configurable, por defecto < 10 unidades)
- Reporte: insumo más costoso por categoría
- Carga masiva de insumos vía JSON
- Búsqueda/filtro en tiempo real por nombre o categoría
- Edición inline directamente en la tabla

## Estructura del proyecto

```
prueba-tecnica/
├── back/
│   ├── main.py          # Endpoints de la API
│   ├── models.py        # Modelo de base de datos (SQLAlchemy)
│   ├── schemas.py       # Esquemas de validación (Pydantic)
│   ├── database.py      # Conexión a la base de datos
│   └── requirements.txt
├── front/
│   ├── index.html
│   ├── app.js
│   └── style.css
└── insumos.json         # Datos de ejemplo para carga masiva
```

## Instalación y uso

### Backend

```bash
cd back
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Crea un archivo `.env` dentro de `back/` con:

```
DATABASE_URL=sqlite:///./inventario.db
```

Inicia el servidor:

```bash
uvicorn main:app --reload
```

La API estará disponible en `http://127.0.0.1:8000`.  
Documentación interactiva: `http://127.0.0.1:8000/docs`

### Frontend

Abre `front/index.html` directamente en el navegador. Asegúrate de que el backend esté corriendo primero.

## Endpoints principales

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/insumos` | Lista todos los insumos |
| GET | `/insumos/{id}` | Obtiene un insumo por ID |
| POST | `/insumos` | Crea un insumo |
| PUT | `/insumos/{id}` | Actualiza un insumo |
| DELETE | `/insumos/{id}` | Desactiva un insumo (soft delete) |
| GET | `/insumos/stock-bajo` | Insumos con stock bajo (default < 10) |
| GET | `/insumos/reporte` | Insumo más costoso por categoría |
| GET | `/insumos/categoria/{categoria}` | Filtra por categoría |
| POST | `/insumos/masivo` | Carga masiva desde lista JSON |
| PATCH | `/insumo/{id}/precio` | Actualiza solo el precio |

## Datos de ejemplo

El archivo `insumos.json` contiene 30 insumos de ejemplo (carnes, verduras, lácteos, bebidas, abarrotes y desechables) que pueden cargarse usando el endpoint `/insumos/masivo`.
