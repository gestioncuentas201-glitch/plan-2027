# Instructivo de cumplimiento 2027

Página con las casillas de las 52 semanas, las metas de cada bloque y la revisión dominical. Esta guía es para publicarla y editarla sin saber programar.

## Qué hace cada archivo

| Archivo | Para qué sirve | ¿Lo edito? |
| --- | --- | --- |
| `data.json` | Todo el contenido: semanas, casillas y metas | Sí |
| `index.html` | La estructura de la página | No |
| `estilos.css` | Colores y tamaños | Solo si quieres cambiar colores |
| `app.js` | Lo que hace funcionar las casillas | No |
| `README.md` | Esta guía | Si quieres |

## Antes de publicar: lo público es público

Con la cuenta gratuita de GitHub, el repositorio tiene que ser público. Cualquiera con la dirección puede leer tus metas.

- [ ] El plan menciona postulaciones de trabajo. Si tu jefe no lo sabe, usa un nombre de usuario que no te identifique o borra esas líneas de `data.json`.
- [ ] No escribí direcciones IP, MAC, nombre de mi red wifi, usuarios ni contraseñas.
- [ ] No escribí montos de deudas, salario ni datos de otras personas.

Las casillas que marcas y tus notas no se publican. Se guardan solo en tu navegador.

## Publicar en GitHub Pages

Hazlo desde un computador; en el celular es incómodo. Toma unos 15 minutos.

1. Descomprime el archivo ZIP. Debes ver los 5 archivos sueltos.
2. Entra a [github.com](https://github.com) y crea una cuenta gratuita, o inicia sesión.
3. Arriba a la derecha, haz clic en **+** y luego en **New repository**.
4. En **Repository name** escribe `plan-2027`. Marca **Public**. Haz clic en **Create repository**.
5. En la página que aparece, haz clic en **uploading an existing file**.
6. Arrastra los 5 archivos, no la carpeta. Haz clic en **Commit changes**.
7. Entra a **Settings** (Configuración) y, en el menú de la izquierda, a **Pages** (Páginas).
8. En **Source** (Origen) elige **Deploy from a branch** (Implementar desde una rama).
9. En la rama elige `main`, en la carpeta deja `/(root)`, y haz clic en **Save** (Guardar).
10. Espera hasta 10 minutos y recarga. Arriba aparecerá la dirección, parecida a `https://tu-usuario.github.io/plan-2027/`.
11. Abre esa dirección en tu celular y agrégala a la pantalla de inicio.

## Cambiar una casilla o una meta

1. En tu repositorio, abre `data.json` y haz clic en el lápiz (**Edit this file**).
2. Usa Ctrl+F para buscar el texto que quieres cambiar.
3. Cambia solo lo que está entre comillas.
4. Haz clic en **Commit changes** y espera unos minutos.

Así se ve una semana:

```json
{
  "numero": 1,
  "nota": "",
  "tareas": [
    "Inglés: verbos 1–25 en Anki; etiqueta 20 objetos de la cocina.",
    "Redes: 3,5 h de Networking Basics.",
    "Correr 40 min: sábado 16, domingo 24."
  ]
}
```

Tres reglas para no dañarlo:

- Cada texto va entre comillas dobles `"`. Si necesitas comillas dentro del texto, usa las curvas “ ”.
- Hay coma después de cada línea de la lista, menos en la última.
- No cambies las palabras que están antes de los dos puntos, como `"tareas"` o `"numero"`.

Si cambias el texto de una casilla ya marcada, aparecerá sin marcar. Vuelve a marcarla.

## Si algo falla

| Lo que ves | Qué hacer |
| --- | --- |
| "Hay un error en data.json cerca de la línea…" | Ve a esa línea y a la anterior. Casi siempre falta una coma o una comilla |
| "No encontré data.json" | Sube el archivo a la misma carpeta que `index.html`, con ese nombre exacto |
| Error 404 de GitHub | Espera 10 minutos. Luego revisa que `index.html` esté suelto y no dentro de una carpeta |
| Cambié algo y no se ve | Espera unos minutos y recarga la página |
| Dañé todo | En `data.json`, haz clic en **History**, abre una versión anterior y copia su contenido |
| Mis casillas desaparecieron | Estás en otro navegador, en modo incógnito, o borraste los datos. Carga tu copia de seguridad |

## Copia de seguridad

El avance no pasa solo del celular al computador. Al final de la página usa **Descargar mi avance** y, en el otro equipo, **Cargar una copia**. Guarda ese archivo en tu Drive, no en GitHub: contiene tus notas.
