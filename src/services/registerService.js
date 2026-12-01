

import { API_URL } from '../api.js'

const register = async (nombre, correo, clave) => {
    try {
        const res = await fetch(`${API_URL}/api/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ nombre, correo, clave }),
        })

        const data = await res.json()
        return data

    } catch (error) {
        console.error(error)
        return { message: 'Error en la solicitud' }
    }
}

export { register }
