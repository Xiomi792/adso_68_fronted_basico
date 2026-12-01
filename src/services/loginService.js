

import { API_URL } from '../api.js'

const login = async (correo, clave) => {
    try {
        const res = await fetch(`${API_URL}/api/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ correo, clave }),
        })

        const data = await res.json()
        return data

    } catch (error) {
        console.error(error)
        return { message: 'Error en la solicitud' }
    }
}

export { login }

