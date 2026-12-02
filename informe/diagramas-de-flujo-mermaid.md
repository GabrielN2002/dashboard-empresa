# Diagramas de flujo de Empresa

Cada bloque contiene el código de un diagrama vertical independiente para Mermaid.

## Figura 1. Acceso al panel e inicio de sesión

```mermaid
flowchart TD
    N0(["Inicio: solicitar acceso al panel"])
    N0 --> N1
    N1{"¿Sesión activa?"}
    N1 -->|No| N2
    N1 -->|Sí| X1(["Fin: abrir el panel"])
    N2[/"Ingresar usuario y contraseña"/]
    N2 --> N3
    N3{"¿Ambos campos tienen contenido?"}
    N3 -->|Sí| N4
    N3 -->|No| X3(["Fin del intento: mostrar los errores de entrada"])
    N4["Guardar la sesión activa en la cookie"]
    N4 --> N5
    N5(["Fin: abrir el panel"])
```

## Figura 2. Consulta del perfil y cierre de sesión

```mermaid
flowchart TD
    N0(["Inicio: abrir el menú de cuenta"])
    N0 --> N1
    N1{"¿Se eligió Perfil?"}
    N1 -->|No| N2
    N1 -->|Sí| X1(["Fin: leer la sesión y mostrar usuario y contraseña"])
    N2["Seleccionar Logout"]
    N2 --> N3
    N3["Vaciar usuario y contraseña y marcar la sesión inactiva"]
    N3 --> N4
    N4(["Fin: volver a Inicio"])
```

## Figura 3. Consulta y selección de filas

```mermaid
flowchart TD
    N0(["Inicio: abrir el panel"])
    N0 --> N1
    N1["Leer clientes y envíos en paralelo"]
    N1 --> N2
    N2["Mostrar la pestaña elegida con sus filas"]
    N2 --> N3
    N3{"¿Se desea seleccionar filas?"}
    N3 -->|Sí| N4
    N3 -->|No| X3(["Fin: consultar la tabla visible"])
    N4[/"Marcar o desmarcar filas individuales o todas las filas"/]
    N4 --> N5
    N5["Contar las filas seleccionadas en la pestaña activa"]
    N5 --> N6
    N6(["Fin: habilitar las acciones disponibles"])
```

## Figura 4. Alta y edición de clientes

```mermaid
flowchart TD
    N0(["Inicio: abrir el formulario de cliente"])
    N0 --> N1
    N1[/"Ingresar o modificar los datos del cliente"/]
    N1 --> N2
    N2{"¿Guardar?"}
    N2 -->|Sí| N3
    N2 -->|No| X2(["Fin: cancelar el borrador"])
    N3{"¿Datos válidos?"}
    N3 -->|Sí| N4
    N3 -->|No| X3(["Fin del intento: indicar el dato que debe corregirse"])
    N4["Insertar el cliente nuevo o actualizar por ID"]
    N4 --> N5
    N5{"¿Escritura exitosa?"}
    N5 -->|Sí| N6
    N5 -->|No| X5(["Fin del intento: mostrar el error en el formulario"])
    N6(["Fin: cerrar el formulario y actualizar el panel"])
```

## Figura 5. Alta y edición de envíos

```mermaid
flowchart TD
    N0(["Inicio: abrir el formulario de envío"])
    N0 --> N1
    N1[/"Ingresar datos de la venta y elegir cliente, si corresponde"/]
    N1 --> N2
    N2{"¿Guardar?"}
    N2 -->|Sí| N3
    N2 -->|No| X2(["Fin: cancelar el borrador"])
    N3{"¿Datos válidos?"}
    N3 -->|Sí| N4
    N3 -->|No| X3(["Fin del intento: indicar el error de validación"])
    N4["Insertar con ID automático o actualizar por ID existente"]
    N4 --> N5
    N5{"¿Escritura exitosa?"}
    N5 -->|Sí| N6
    N5 -->|No| X5(["Fin del intento: mostrar el error en el formulario"])
    N6(["Fin: cerrar el formulario y actualizar el panel"])
```

## Figura 6. Eliminación de clientes y envíos

```mermaid
flowchart TD
    N0(["Inicio: solicitar la eliminación"])
    N0 --> N1
    N1[/"Mostrar el ID o la cantidad de filas"/]
    N1 --> N2
    N2{"¿Confirmar?"}
    N2 -->|Sí| N3
    N2 -->|No| X2(["Fin: conservar las filas"])
    N3["Eliminar por ID en la tabla correspondiente"]
    N3 --> N4
    N4{"¿Eliminación exitosa?"}
    N4 -->|Sí| N5
    N4 -->|No| X4(["Fin del intento: mostrar el motivo en el diálogo"])
    N5["Quitar los ID eliminados de la selección"]
    N5 --> N6
    N6(["Fin: cerrar el diálogo y actualizar el panel"])
```

## Figura 7. Impresión de los dos reportes

```mermaid
flowchart TD
    N0(["Inicio: elegir la pestaña que se imprimirá"])
    N0 --> N1
    N1["Seleccionar Print en File o usar el atajo de impresión"]
    N1 --> N2
    N2["Preparar encabezado Empresa y nombre de la tabla"]
    N2 --> N3
    N3["Incluir los títulos de columna y todas las filas visibles de la tabla"]
    N3 --> N4
    N4[/"Mostrar el diálogo de impresión del navegador"/]
    N4 --> N5
    N5{"¿Confirmar impresión?"}
    N5 -->|Sí| N6
    N5 -->|No| X5(["Fin: cancelar la impresión"])
    N6(["Fin: enviar el reporte al destino elegido"])
```

## Figura 8. Cierre del panel y salida

```mermaid
flowchart TD
    N0(["Inicio: abrir File en el panel"])
    N0 --> N1
    N1{"¿Se eligió Close Form?"}
    N1 -->|No| N2
    N1 -->|Sí| X1(["Fin: regresar a Inicio"])
    N2["Seleccionar Exit"]
    N2 --> N3
    N3["Solicitar el cierre de la ventana"]
    N3 --> N4
    N4{"¿El navegador permite el cierre?"}
    N4 -->|Sí| N5
    N4 -->|No| X4(["Fin: la ventana sigue abierta"])
    N5(["Fin: ventana cerrada"])
```
