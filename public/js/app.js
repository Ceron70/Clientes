document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const form = document.getElementById('contactForm');
    const rutInput = document.getElementById('rut');
    const resultDiv = document.getElementById('result');
    const validarRutCheckbox = document.getElementById('validarRut');

    rutInput.setCustomValidity('');
    form.classList.remove('was-validated');

    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
    }

    const formData = {
        rut: rutInput.value,
        nombre: document.getElementById('nombre').value,
        ciudad: document.getElementById('ciudad').value,
        comuna: document.getElementById('comuna').value,
        fono: document.getElementById('fono').value
    };

    // ============================================
    // VALIDACIÓN DEL RUT (Opcional para pruebas)
    // ============================================
    // La función validarRUT() verifica el algoritmo del módulo 11
    // usado en Chile para validar RUTs.
    //
    // Para ingresar datos de prueba, puedes desmarcar la casilla
    // "Validar RUT" y así permitir RUTs no válidos.
    // ============================================
    if (validarRutCheckbox && validarRutCheckbox.checked) {
        if (!validarRUT(formData.rut)) {
            rutInput.setCustomValidity('RUT inválido');
            form.classList.add('was-validated');
            resultDiv.className = 'result error';
            resultDiv.textContent = 'RUT inválido (desmarca "Validar RUT" para pruebas)';
            return;
        }
    }

    // Enviar datos al servidor
    fetch('/api/clientes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            resultDiv.className = 'result success';
            resultDiv.textContent = `Cliente guardado exitosamente!\n\nRUT: ${formData.rut}\nNombre: ${formData.nombre}\nCiudad: ${formData.ciudad}\nComuna: ${formData.comuna}\nFono: ${formData.fono}`;
            // Limpiar formulario
            this.reset();
        } else {
            resultDiv.className = 'result error';
            resultDiv.textContent = `Error: ${data.message}`;
        }
    })
    .catch(error => {
        resultDiv.className = 'result error';
        resultDiv.textContent = 'Error al conectar con el servidor';
        console.error('Error:', error);
    });
});

function validarRUT(rut) {
    // Limpieza del RUT
    rut = rut.replace(/[.]/g, '').replace(/-/g, '');

    if (rut.length < 8) return false;

    const cuerpo = rut.slice(0, -1);
    const dv = rut.slice(-1).toUpperCase();

    // Calcular dígito verificador
    let suma = 0;
    let multiplo = 2;

    for (let i = cuerpo.length - 1; i >= 0; i--) {
        suma += parseInt(cuerpo[i]) * multiplo;
        multiplo = multiplo === 7 ? 2 : multiplo + 1;
    }

    const dvEsperado = 11 - (suma % 11);
    let dvCalculado;

    if (dvEsperado === 10) {
        dvCalculado = 'K';
    } else if (dvEsperado === 11) {
        dvCalculado = '0';
    } else {
        dvCalculado = dvEsperado.toString();
    }

    return dv === dvCalculado;
}
