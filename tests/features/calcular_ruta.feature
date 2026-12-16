# language: es
Característica: Portal TuRutaToledo en WordPress, OSRM y MariaDB

  Escenario: Navegar desde la portada hasta la sección de Mapas
    Dado que accedo al portal TuRutaToledo
    Cuando pulso en el enlace "Explorar el mapa ↗"
    Entonces debo ver el encabezado "Tu mapa, tu camino."
    Y el contenedor del mapa de rutas debe estar visible

  Esquema del escenario: Calcular ruta con OSRM y guardarla en el historial
    Dado que estoy en la sección de mapas del portal
    Cuando selecciono el modo de transporte "<modo>"
    Y elijo el primer y el segundo lugar del catálogo como origen y destino
    Y pulso el botón de calcular ruta
    Entonces el contenedor OSRM responde correctamente y se muestra la información de la ruta
    Y la ruta queda guardada en el historial del navegador

    Ejemplos:

      | modo    |
      | driving |
      | bicycle |
      | foot    |

  Escenario: Flujo completo de usuario (Registro, Login, Compartir ruta y Votar en Comunidad)
    Dado que accedo al portal TuRutaToledo
    Cuando navego a la sección de "Registro"
    Y completo el formulario de registro con un usuario nuevo
    Entonces debo ver el mensaje de confirmación "Cuenta creada. Ya puedes iniciar sesión."
    Cuando inicio sesión con el usuario recién creado
    Y calculo una ruta en modo "foot" en la sección de mapas
    Y navego a la sección de "Comunidad"
    Y comparto la ruta calculada con el título "Paseo turístico automatizado"
    Entonces debo ver el aviso de comunidad "¡Ruta publicada! Ya está disponible en Comunidad."
    Cuando voto la ruta recién publicada con 5 estrellas
    Entonces debo ver el aviso de comunidad "¡Gracias por valorar esta ruta!"
