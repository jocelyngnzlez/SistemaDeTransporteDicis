// Base de datos simulada
let pasajeros = [];
let registrosConductor = [];
let buses = {
    'Bus 1': { estado: 'Disponible', conductor: null },
    'Bus 2': { estado: 'Disponible', conductor: null }
};
let viajesRealizados = 0;

function showScreen(role, event) {
    // Actualizar botones
    document.querySelectorAll('.role-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Mostrar pantalla
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(role).classList.add('active');

    // Actualizar datos si es administrador
    if (role === 'administrador') {
        actualizarPanelAdmin();
    }
}

function registrarPasajero() {
    const nombre = document.getElementById('nombrePasajero').value;
    const parada = document.getElementById('paradaPasajero').value;

    if (!nombre || !parada) {
        mostrarAlerta('confirmacionPasajero', 'Por favor completa todos los campos', 'danger');
        return;
    }

    const pasajero = {
        id: Date.now(),
        nombre: nombre,
        parada: parada,
        hora: new Date().toLocaleTimeString(),
        estado: 'Esperando'
    };

    pasajeros.push(pasajero);
    
    mostrarAlerta('confirmacionPasajero', 
        `✅ ¡Registro exitoso! Estás en la parada: ${parada}`, 
        'success');

    actualizarInfoPasajero();
    
    // Limpiar formulario
    document.getElementById('nombrePasajero').value = '';
    document.getElementById('paradaPasajero').value = '';
}

function actualizarInfoPasajero() {
    const total = pasajeros.filter(p => p.estado === 'Esperando').length;
    document.getElementById('totalEsperando').textContent = total;
    document.getElementById('posicionFila').textContent = total > 0 ? total : '-';
    
    let tiempo = 'En espera';
    if (total >= 50) {
        tiempo = '5-10 minutos';
    } else if (total >= 30) {
        tiempo = '10-15 minutos';
    } else {
        tiempo = '15-20 minutos';
    }
    document.getElementById('tiempoEstimado').textContent = tiempo;
}

function registrarLlegada() {
    const conductor = document.getElementById('nombreConductor').value;
    const bus = document.getElementById('numeroBus').value;

    if (!conductor) {
        alert('Por favor ingresa tu nombre');
        return;
    }

    const registro = {
        tipo: 'Llegada',
        conductor: conductor,
        bus: bus,
        hora: new Date().toLocaleTimeString(),
        fecha: new Date().toLocaleDateString()
    };

    registrosConductor.push(registro);
    buses[bus].estado = 'En Parada';
    buses[bus].conductor = conductor;

    mostrarHistorialConductor();
    document.getElementById('paradaActual').textContent = `${bus} - En Parada (Esperando pasajeros)`;
    
    mostrarAlerta('historialConductor', 
        `✅ Llegada registrada: ${bus} a las ${registro.hora}`, 
        'success', true);
}

function registrarSalida() {
    const conductor = document.getElementById('nombreConductor').value;
    const bus = document.getElementById('numeroBus').value;

    if (!conductor) {
        alert('Por favor ingresa tu nombre');
        return;
    }

    const registro = {
        tipo: 'Salida',
        conductor: conductor,
        bus: bus,
        hora: new Date().toLocaleTimeString(),
        fecha: new Date().toLocaleDateString()
    };

    registrosConductor.push(registro);
    buses[bus].estado = 'En Ruta';
    viajesRealizados++;

    // Simular que los pasajeros abordan
    const pasajerosAbordados = pasajeros.filter(p => p.estado === 'Esperando').length;
    pasajeros = pasajeros.map(p => {
        if (p.estado === 'Esperando') {
            return { ...p, estado: 'Abordado' };
        }
        return p;
    });

    mostrarHistorialConductor();
    document.getElementById('paradaActual').textContent = `${bus} - En Ruta`;
    
    mostrarAlerta('historialConductor', 
        `🚀 Salida registrada: ${bus} a las ${registro.hora} - ${pasajerosAbordados} pasajeros abordados`, 
        'success', true);

    actualizarInfoPasajero();
}

function mostrarHistorialConductor() {
    const historial = document.getElementById('historialConductor');
    const ultimos = registrosConductor.slice(-5).reverse();
    
    let html = '<div class="info-card"><h3>📋 Últimos Registros</h3>';
    ultimos.forEach(reg => {
        html += `<p>⏰ ${reg.hora} - ${reg.tipo} de ${reg.bus}</p>`;
    });
    html += '</div>';
    
    historial.innerHTML = html;
}

function actualizarPanelAdmin() {
    const esperando = pasajeros.filter(p => p.estado === 'Esperando').length;
    document.getElementById('totalPasajerosAdmin').textContent = esperando;
    
    const busesEnRuta = Object.values(buses).filter(b => b.estado === 'En Ruta').length;
    document.getElementById('busesActivos').textContent = busesEnRuta;
    document.getElementById('viajesHoy').textContent = viajesRealizados;

    // Alertas automáticas
    let alertas = '';
    if (esperando >= 80) {
        alertas += `<div class="alert alert-danger">⚠️ ¡ALERTA! ${esperando} pasajeros esperando. Se recomienda enviar 2 autobuses inmediatamente.</div>`;
    } else if (esperando >= 50) {
        alertas += `<div class="alert alert-warning">⚠️ ${esperando} pasajeros esperando. Se recomienda enviar un autobús.</div>`;
    } else if (esperando >= 30) {
        alertas += `<div class="alert alert-warning">📊 ${esperando} pasajeros esperando. Monitorear de cerca.</div>`;
    } else {
        alertas += `<div class="alert alert-success">✅ Servicio operando normalmente. ${esperando} pasajeros esperando.</div>`;
    }
    document.getElementById('alertasAdmin').innerHTML = alertas;

    // Lista de pasajeros por parada
    const paradasCount = {};
    pasajeros.filter(p => p.estado === 'Esperando').forEach(p => {
        paradasCount[p.parada] = (paradasCount[p.parada] || 0) + 1;
    });

    let listaHTML = '';
    for (const [parada, count] of Object.entries(paradasCount)) {
        listaHTML += `
            <div class="parada-item">
                <strong>${parada}</strong>
                <span style="background: #667eea; color: white; padding: 5px 15px; border-radius: 20px;">
                    ${count} pasajero${count > 1 ? 's' : ''}
                </span>
            </div>
        `;
    }
    document.getElementById('listaParadas').innerHTML = listaHTML || '<p style="text-align: center; color: #999;">No hay pasajeros esperando</p>';
}

function enviarBus(cantidad) {
    const esperando = pasajeros.filter(p => p.estado === 'Esperando').length;
    
    if (esperando < 30) {
        alert('⚠️ No hay suficientes pasajeros para enviar un autobús (mínimo 30)');
        return;
    }

    let mensaje = '';
    if (cantidad === 1) {
        mensaje = `🚌 Autobús enviado para ${esperando} pasajeros`;
        viajesRealizados++;
    } else {
        mensaje = `🚌🚌 Dos autobuses enviados para ${esperando} pasajeros`;
        viajesRealizados += 2;
    }

    // Simular envío
    pasajeros = pasajeros.map(p => {
        if (p.estado === 'Esperando') {
            return { ...p, estado: 'Asignado' };
        }
        return p;
    });

    mostrarAlerta('alertasAdmin', `✅ ${mensaje}`, 'success');
    
    setTimeout(() => {
        actualizarPanelAdmin();
        actualizarInfoPasajero();
    }, 500);
}

function mostrarAlerta(elementId, mensaje, tipo, append = false) {
    const elemento = document.getElementById(elementId);
    const alerta = `<div class="alert alert-${tipo}">${mensaje}</div>`;
    
    if (append) {
        elemento.innerHTML = alerta + elemento.innerHTML;
    } else {
        elemento.innerHTML = alerta;
    }

    setTimeout(() => {
        if (!append) elemento.innerHTML = '';
    }, 5000);
}

// Actualizar info cada 5 segundos
setInterval(() => {
    const screenActiva = document.querySelector('.screen.active');
    if (screenActiva && screenActiva.id === 'administrador') {
        actualizarPanelAdmin();
    } else if (screenActiva && screenActiva.id === 'pasajero') {
        actualizarInfoPasajero();
    }
}, 5000);

// Inicializar
actualizarInfoPasajero();
