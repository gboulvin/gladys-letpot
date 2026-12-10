# LetPot

Jardines hidropónicos LetPot: estado de conexión y avisos mediante la nube LetPot.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **LetPot** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abre la pestaña **Configuración**, introduce el correo y la contraseña de tu cuenta de la app LetPot y guarda. El botón **Probar la conexión** los comprueba. El intervalo de actualización (de 60 a 3600 s, 300 por defecto) fija cada cuánto se lee la nube LetPot. El acceso es **solo mediante la nube**: las credenciales solo se envían a la nube de LetPot.

## Uso

Lanza una búsqueda en Gladys: cada jardín de tu cuenta se encuentra como un dispositivo con la función **Conexión a la nube** (100 = en línea, 0 = sin conexión). Añádelo a tus paneles y escenas.

## Escenas y paneles

- **Disparadores**: _Jardín de nuevo en línea_ y _Jardín sin conexión_, con filtro por jardín y el nombre del jardín como variable.
- **Acción**: _Actualizar los jardines_ lee la nube LetPot y devuelve el número de jardines encontrados y en línea.
- **Widget**: _Jardines LetPot_ muestra el estado de cada jardín y un botón para actualizar.

## Límites

La iluminación, la bomba, el modo de crecimiento y el nivel de agua aún no están disponibles: LetPot solo los expone mediante un protocolo MQTT binario que requiere una biblioteca cliente MQTT, que esta integración no incluye. La API de la nube utilizada no es oficial y puede cambiar.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abre una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-letpot/issues).
