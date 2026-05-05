const URL_API = 'http://127.0.0.1:8000/insumos';

// Variable global para el filtro
let memoriaInsumos = [];
let editandoId = null;

// 1. OBTENER DATOS DEL BACKEND
async function cargarInsumos() {
    const mensajeError = document.getElementById('mensaje-error');
    try {
        const respuesta = await fetch(URL_API);
        if (!respuesta.ok) throw new Error('Error en la API.');
        
        memoriaInsumos = await respuesta.json();

        if (memoriaInsumos.length === 0) {
            mensajeError.textContent = 'No hay insumos registrados.';
            mensajeError.style.display = 'block';
            document.getElementById('tabla-body').innerHTML = ''; 
            return; 
        }
        
        mensajeError.style.display = 'none';
        pintarTabla(memoriaInsumos);

    } catch (error) {
        mensajeError.textContent = 'Error crítico: No se pudo conectar con el servidor backend.';
        mensajeError.style.display = 'block';
        document.getElementById('tabla-body').innerHTML = '';
    }
}

function pintarTabla(listaA_Pintar) {
    const tbody = document.getElementById('tabla-body');
    tbody.innerHTML = ''; 
    
    for (let insumo of listaA_Pintar) {
        // MODO EDICIÓN: Si el ID coincide, pintamos cajas de texto
        if (insumo.id === editandoId) {
            const filaEdicion = `
                <tr>
                    <td>${insumo.id}</td>
                    <td><input type="text" id="edit-nombre-${insumo.id}" value="${insumo.nombre}"></td>
                    <td><input type="text" id="edit-categoria-${insumo.id}" value="${insumo.categoria}"></td>
                    <td><input type="number" id="edit-precio-${insumo.id}" value="${insumo.precio}" step="0.01"></td>
                    <td><input type="number" id="edit-stock-${insumo.id}" value="${insumo.stock}"></td>
                    <td>${insumo.activo ? 'Activo' : 'Inactivo'}</td>
                    <td>
                        <button class="btn-guardar" onclick="guardarEdicion(${insumo.id})">Guardar</button>
                        <button class="btn-cancelar" onclick="cancelarEdicion()">Cancelar</button>
                    </td>
                </tr>
            `;
            tbody.insertAdjacentHTML('beforeend', filaEdicion);
            
        } else {
            // MODO NORMAL: Calculamos qué botón de estado mostrar
            let botonEstado = '';
            
            if (insumo.activo) {
                botonEstado = `<button class="btn-desactivar" onclick="desactivarInsumo(${insumo.id})">Desactivar</button>`;
            } else {
                botonEstado = `<button class="btn-reactivar" onclick="reactivarInsumo(${insumo.id})">Reactivar</button>`;
            }

            // Pintamos la fila normal con el botón Editar y el botón de estado correspondiente
            const filaNormal = `
                <tr>
                    <td>${insumo.id}</td>
                    <td>${insumo.nombre}</td>
                    <td>${insumo.categoria}</td>
                    <td>$${insumo.precio}</td>
                    <td>${insumo.stock}</td>
                    <td>${insumo.activo ? 'Activo' : 'Inactivo'}</td>
                    <td>
                        <button class="btn-editar" onclick="activarEdicion(${insumo.id})">Editar</button>
                        ${botonEstado}
                    </td>
                </tr>
            `;
            tbody.insertAdjacentHTML('beforeend', filaNormal);
        }
    }
}

function activarEdicion(id) {
    editandoId = id;
    cargarInsumos();
}

function cancelarEdicion() {
    editandoId = null;
    cargarInsumos();
}

// Recolecta los datos de las cajas, hace el PUT al backend y apaga el modo edición
async function guardarEdicion(id) {
    const insumoActualizado = {
        nombre: document.getElementById(`edit-nombre-${id}`).value,
        categoria: document.getElementById(`edit-categoria-${id}`).value,
        precio: parseFloat(document.getElementById(`edit-precio-${id}`).value),
        stock: parseInt(document.getElementById(`edit-stock-${id}`).value)
    };

    try {
        const respuesta = await fetch(`${URL_API}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(insumoActualizado)
        });

        if (!respuesta.ok) throw new Error('Error al actualizar el insumo.');

        editandoId = null; // Apagamos el modo edición
        cargarInsumos();   // Traemos los datos frescos de la base de datos

    } catch (error) {
        alert(error.message);
    }
}

// 3. DESACTIVAR UN INSUMO
async function desactivarInsumo(id) {
    const estaSeguro = confirm('¿Estás seguro de que deseas desactivar este insumo?');
    
    if (!estaSeguro) {
        return; 
    }

    try {
        const respuesta = await fetch(`${URL_API}/${id}`, {
            method: 'DELETE'
        });

        if (!respuesta.ok) {
            throw new Error('Hubo un problema al intentar desactivar el insumo.');
        }

        cargarInsumos();

    } catch (error) {
        alert(error.message);
    }
}

async function reactivarInsumo(id) {
    try {
        const responseVer = await fetch(`${URL_API}/${id}`);
        if (!responseVer.ok) {
            throw new Error('No se pudo verificar el insumo.');
        }

        const insumo = await responseVer.json();
        if (insumo.stock === 0) {
            alert('No es posible reactivar un producto con stock 0.');
            return;
        }

        const estaSeguro = confirm('¿Estás seguro de reactivar este insumo?');
        if (!estaSeguro) return;

        const respuesta = await fetch(`${URL_API}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ activo: true })
        });

        if (!respuesta.ok) throw new Error('Error al intentar reactivar el insumo.');

        cargarInsumos();

    } catch (error) {
        alert(error.message);
    }
}

// 4. CREAR UN INSUMO NUEVO
document.getElementById('form-crear').addEventListener('submit', async function(evento) {
    evento.preventDefault();

    const nuevoInsumo = {
        nombre: document.getElementById('nombre').value,
        categoria: document.getElementById('categoria').value,
        precio: parseFloat(document.getElementById('precio').value),
        stock: parseInt(document.getElementById('stock').value)
    };

    try {
        const respuesta = await fetch(URL_API, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(nuevoInsumo)
        });

        if (!respuesta.ok) {
            throw new Error('No se pudo crear el insumo. Revisa los datos.');
        }

        document.getElementById('form-crear').reset();
        cargarInsumos();

    } catch (error) {
        alert(error.message);
    }
});

// 5. FILTRO DE BÚSQUEDA
document.getElementById('buscador').addEventListener('keyup', function(evento) {
    const texto = evento.target.value.toLowerCase();
    
    const resultados = memoriaInsumos.filter(insumo => 
        insumo.nombre.toLowerCase().includes(texto) || 
        insumo.categoria.toLowerCase().includes(texto)
    );
    
    pintarTabla(resultados);
});

// 6. ARRANQUE INICIAL
cargarInsumos();