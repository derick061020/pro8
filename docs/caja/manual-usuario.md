# Manual de uso del módulo de Caja

Guía para cajeros, administradores y personal contable. Describe cómo funciona la caja, cómo aprovechar sus opciones, qué reportes usar en cada situación y qué límites tiene el módulo.

Para consultar las novedades sobre métodos de pago, cobros, destinos, POS y propinas, consulte también la guía de [Novedades en Cobros, POS y Caja](../../resources/docs/tenant/esenciales/ventas/pos/pos-cobros-caja-y-propinas.md).

---

## 1. Qué es la caja y qué controla

En el sistema, una **caja** es un turno de trabajo con dinero: se abre con un saldo inicial, recibe cobros y pagos durante la jornada y se cierra contando el efectivo. Cada usuario tiene como máximo una caja abierta a la vez.

El módulo responde tres preguntas en todo momento:

| Pregunta | Dónde se ve |
|---|---|
| ¿Cuánto efectivo debe haber en la caja? | Efectivo teórico del cierre y de los reportes |
| ¿Cuánto se cobró que no está en la caja (Yape, tarjeta, transferencia)? | Fondos por destino |
| ¿Cuánto se vendió sin cobrar? | Ventas al crédito |

Todo cobro y todo pago queda registrado una sola vez en el **libro de caja**. Los reportes, el listado de cajas y el cierre leen del mismo libro, por lo que las cifras coinciden entre sí.

### Efectivo y otros medios

El sistema distingue dos tipos de dinero:

- **Efectivo:** billetes y monedas que entran o salen del cajón. Es lo único que se cuenta al cerrar.
- **Otros medios:** Yape, Plin, tarjetas, transferencias y depósitos. Ese dinero no pasa por el cajón; llega a una cuenta, billetera o pasarela. El sistema lo registra en el turno y lo agrupa por el destino donde quedó, para que pueda conciliarse con el estado de cuenta correspondiente.

Esta separación es la que permite que el arqueo cuadre: al cerrar, solo se compara el efectivo teórico con el efectivo contado.

---

## 2. Configuración inicial

Antes de operar conviene revisar cuatro puntos en **Configuración**.

### 2.1 Medios de pago

En **Configuración → Métodos de pago** se define con qué se cobra y se paga. Para cada medio:

- **Para cobrar / Para pagar:** un medio puede servir para ambos usos o solo para uno. Por ejemplo, la tarjeta del cliente sirve para cobrar; la tarjeta de la empresa, para pagar.
- **Cuenta:** el lugar donde queda el dinero. El efectivo va siempre a la caja. Yape, Plin, tarjetas y transferencias van a una cuenta bancaria, billetera o pasarela. Puede fijarse una cuenta única (Yape del negocio) o dejar que se elija en cada operación (transferencias a distintos bancos).
- **Logotipo y orden:** facilitan la selección en el punto de venta.

Los medios *Crédito* y *Contado* no son formas de pago sino condiciones de venta; el sistema los administra internamente y no aparecen en el catálogo.

### 2.2 Cuentas y destinos

En **Finanzas → Cuentas** se registran las cuentas donde puede quedar el dinero: cuentas bancarias, billeteras digitales, pasarelas de tarjetas y tarjetas de la empresa. Cada cuenta tiene una moneda y puede ser general o pertenecer a una sucursal. Solo las cuentas de la sucursal del cajero, más las generales, se ofrecen al cobrar.

Cada cuenta indica si **recibe cobros**, si **permite pagos** o ambos. Una pasarela de tarjetas recibe cobros pero no paga; la tarjeta de la empresa paga pero no cobra.

### 2.3 Reportes de caja visibles

En **Configuración → Avanzado → Reportes de caja** el administrador decide qué reportes se ofrecen al generar el reporte de una caja. Todos están activos por defecto. El **Cierre de caja** no se puede desactivar porque respalda el arqueo.

Los reportes desactivados dejan de mostrarse en la pantalla, pero los enlaces existentes y la aplicación móvil continúan generándolos.

### 2.4 Otras opciones

- **Reportes de caja para vendedores:** permite que los usuarios con perfil vendedor generen los reportes de sus cajas. Por defecto solo el administrador puede hacerlo.
- **Propinas:** activa el registro de propinas en el punto de venta.
- **Moneda extranjera:** si la empresa cobra en dólares, la apertura permite declarar un fondo inicial en dólares y el cierre pide contarlos por separado.

---

## 3. Operación diaria

### 3.1 Abrir la caja

En **Caja → Aperturar caja** se indica el saldo inicial en efectivo (y en dólares, si aplica). El sistema registra la hora de apertura y la sucursal.

Recomendaciones:

- Contar el fondo inicial antes de declararlo. El saldo inicial forma parte del efectivo teórico y una cifra equivocada aparecerá como sobrante o faltante al cerrar.
- Cada cajero debe abrir su propia caja. Los cobros se atribuyen a la caja abierta del usuario que los registra.

### 3.2 Cobrar en el punto de venta

Al cobrar una venta se elige el medio de pago y, cuando corresponde, la cuenta de destino.

- **Efectivo con vuelto:** se ingresa el importe entregado por el cliente. El sistema calcula el vuelto y registra en caja solo el importe cobrado.
- **Pago mixto:** puede combinarse efectivo con Yape, tarjeta u otros medios. Cada parte queda registrada con su destino. El vuelto se descuenta únicamente del efectivo.
- **Tarjeta, Yape, Plin, transferencia:** el cobro se registra en el turno, pero no en el efectivo. Aparece en *Fondos por destino* y en *Cobros por medio de pago*.
- **Moneda extranjera:** un cobro en dólares se registra en dólares y se convierte a soles al tipo de cambio venta del día del cobro. El efectivo en dólares se arquea en dólares.
- **Propinas:** con la opción activada, el punto de venta permite anotar la propina y el empleado que la recibe. Si el cliente la paga junto con la venta, entra a la caja y se identifica como propina en el cierre; si la entrega en mano, queda anotada pero no se espera en el arqueo.

Reglas que el sistema aplica:

- No se puede cobrar sin una caja abierta, ni en efectivo ni por otros medios.
- Los pagos no pueden superar el total del comprobante, salvo por la propina anotada.
- Si el cliente paga de más con tarjeta o billetera, el sistema no lo acepta: no existe vuelto en esos medios.

### 3.3 Ventas al crédito y cobranzas

Una venta al crédito no genera movimiento de caja: se registra como pendiente de cobro. Cuando el cliente paga, el cobro se registra desde la lista de comprobantes o notas de venta (opción *Pagos*) e ingresa a la caja abierta de quien lo recibe.

El cobro de un crédito puede hacerse en un turno distinto al de la venta, incluso por otro cajero. El sistema lo presenta como **cobranza de crédito** y, si el comprobante es de un turno anterior, lo separa de las ventas del día para que el cierre no infle las ventas.

### 3.4 Gastos, compras e ingresos

- **Gastos:** al registrar un gasto pagado en efectivo, el importe sale de la caja abierta. Un gasto pagado con la tarjeta de la empresa o por transferencia no toca el efectivo, pero queda registrado en el turno como egreso por ese destino.
- **Compras:** igual que los gastos. Una compra al crédito no genera movimiento hasta que se paga; el reporte *Resumen de operaciones* muestra el saldo pendiente con proveedores.
- **Ingresos de finanzas:** cobros que no corresponden a ventas (alquileres, reembolsos, aportes). Entran a la caja o a la cuenta indicada.
- **Traspasos:** el depósito de efectivo de la caja al banco, o el retiro del banco a la caja, se registra en Finanzas como traspaso entre cuentas y descuenta o suma en el efectivo teórico.

El sistema no permite pagar en efectivo más de lo que hay en la caja.

### 3.5 Anulaciones y correcciones

- Anular un comprobante, una nota de venta, un gasto o una compra retira su cobro o pago del efectivo teórico. El movimiento queda visible como anulado en el libro de caja, sin sumar.
- Si la operación anulada pertenece a una **caja ya cerrada**, esa caja no se modifica: la devolución se registra en la caja abierta del usuario que anula. Así, el arqueo firmado al cerrar se conserva.
- Los pagos de una caja cerrada no se pueden editar ni eliminar. Si hubo un error, la corrección se hace anulando la operación.

### 3.6 Cerrar la caja

Al cerrar, el sistema muestra el efectivo teórico y pide el **efectivo contado**. La diferencia se registra como sobrante, faltante o cuadrada. Si hay diferencia, es obligatorio explicarla en las observaciones.

Después del cierre:

- La caja queda cerrada y su arqueo no cambia.
- Se puede imprimir el **Cierre de caja** en A4, ticket o Excel.
- Los cobros de créditos de esa caja que lleguen después se registran en la caja abierta que los reciba.

---

## 4. Reportes

Desde **Caja → Reportes** se generan los reportes de una caja. Todos leen del libro de caja, así que pueden cruzarse entre sí sin diferencias.

| Reporte | Para qué sirve | Quién lo usa |
|---|---|---|
| **Cierre de caja** | Arqueo del turno: saldo inicial, efectivo cobrado y pagado, efectivo teórico frente al contado, fondos por destino, cobros por medio de pago, propinas y ventas al crédito. Es el documento que se archiva al cerrar. | Caja, administración |
| **Libro de caja** | Detalle cronológico de cada ingreso y egreso: fecha, comprobante, cliente o proveedor, medio de pago, destino, moneda e importe. Permite ubicar un cobro concreto o conciliar con el banco. | Administración, contabilidad |
| **Resumen de operaciones** | Totales del turno por tipo de comprobante (factura, boleta, nota de venta), por concepto y canal, compras y cuentas por pagar, notas de crédito y débito. | Administración, contabilidad |
| **Créditos y cobranzas** | Comprobantes emitidos al crédito en el turno con su saldo pendiente, y cobranzas de crédito recibidas. | Administración, cobranzas |
| **Productos vendidos** | Cantidad y valor de los artículos vendidos, por producto, categoría y comprobante. Incluye ventas al crédito. No es un reporte de dinero. | Administración, almacén |

Opciones útiles:

- **Formato:** PDF en A4 o ticket (80 y 58 mm) y Excel. El ticket es el formato habitual del cierre en el mostrador.
- **Contenido:** cada reporte permite incluir u omitir cuadros. El arqueo del cierre y el detalle del libro de caja son fijos.
- **Libro de caja:** puede limitarse a efectivo, separar ingresos de egresos, agrupar por medio de pago o por tipo de comprobante, separar por moneda y ordenar del más reciente al más antiguo.
- **Créditos:** puede mostrar solo los saldos pendientes.
- **Productos vendidos:** incluye el cuadro de galones despachados para estaciones de servicio.

### Consolidado del día

El botón **Consolidado del día** del listado de cajas genera un cuadro con todas las cajas abiertas en una fecha, una fila por caja: saldo inicial, efectivo cobrado y pagado, efectivo teórico, contado, diferencia, fondos fuera de caja y total del turno, más los cobros por medio de pago de toda la empresa. Cada fila coincide con el Cierre de caja correspondiente.

### Aplicación móvil

La aplicación móvil genera los mismos reportes con las mismas cifras. Los enlaces antiguos siguen funcionando y abren el reporte nuevo equivalente.

---

## 5. Casos de uso frecuentes

**Bodega o minimarket con un solo cajero.** Abre la caja con el fondo de cambio, cobra en efectivo y Yape, cierra al final del día contando el efectivo e imprime el Cierre de caja en ticket. El Yape aparece en *Fondos por destino* y se concilia con la aplicación del banco.

**Restaurante con mozos y propinas.** Con la opción de propinas activada, cada cuenta puede llevar propina y el nombre del mozo. El Cierre de caja muestra cuánto entró por propinas en efectivo y por otros medios, de modo que el reparto al personal no altere el arqueo. El reporte de propinas por empleado se obtiene en Reportes.

**Ferretería o distribuidora con ventas al crédito.** Las ventas al crédito no entran al efectivo. El reporte *Créditos y cobranzas* lista a quién se fió, cuánto se cobró y cuánto falta; la cobranza posterior ingresa a la caja del día en que se recibe y aparece separada de las ventas.

**Estación de servicio.** La opción *Despacho de combustible* del reporte *Productos vendidos* agrupa los galones despachados por producto para contrastarlos con el contómetro.

**Tienda que cobra en dólares.** La apertura admite fondo en dólares y el cierre pide contarlos aparte. El Cierre de caja presenta el efectivo en soles y en dólares en columnas distintas; el total del turno se expresa en soles al tipo de cambio del día de cada cobro.

**Empresa con varias sucursales.** Cada caja registra su sucursal. Las cuentas y terminales de tarjeta pueden ser generales o de una sucursal; el cajero solo ve las que le corresponden. El Consolidado del día reúne las cajas de todas las sucursales o de una sola.

**Negocio con ventas por pasarela o tienda en línea.** Los cobros confirmados por una pasarela quedan registrados en el turno con destino en esa pasarela. El importe corresponde a lo cobrado; el depósito llega después y neto de comisión, por lo que la conciliación se hace contra la liquidación del operador.

**Cobro de un crédito de la semana pasada.** El cajero registra el pago desde el comprobante. Entra a su caja como *cobranza de comprobante de turnos anteriores*, sin sumar a las ventas del día. Si el comprobante estaba en dólares, el reporte muestra la diferencia de cambio entre la emisión y el cobro.

**Caja cerrada con faltante.** El sistema exige una explicación al cerrar. El faltante queda registrado en el Cierre de caja con la observación del cajero. La caja no se puede reabrir ni editar; cualquier corrección posterior se hace mediante anulaciones en la caja abierta.

---

## 6. Reglas, excepciones y límites

Estas son las situaciones en las que el sistema se comporta de una forma determinada por diseño, o en las que no es posible obtener cierta información.

**Sobre el turno y el efectivo**

- No se registran cobros ni pagos sin caja abierta. Los procesos automáticos sin usuario (tienda en línea, integraciones) se registran igual que antes y se concilian al abrir la siguiente caja.
- El efectivo teórico solo considera billetes y monedas. Un cobro con Yape registrado por error con destino caja se marca en el cierre como *registrado con destino caja* para que se corrija.
- El saldo inicial forma parte del efectivo teórico, pero no de los cobros del turno ni de los medios de pago.
- Los pagos con fecha futura no se aceptan.
- Un pago no puede superar el saldo pendiente del comprobante. La única excepción es la propina anotada.

**Sobre cajas cerradas**

- Una caja cerrada no se puede editar, reabrir ni eliminar. Sus pagos tampoco se pueden modificar.
- Las anulaciones de operaciones de una caja cerrada se reflejan en la caja abierta del usuario que anula. Si no hay ninguna caja abierta en ese momento, la anulación se registra en la caja original y queda constancia en el registro del sistema.

**Sobre otros medios de pago**

- Los importes de pasarelas de tarjetas corresponden a lo cobrado, no a lo depositado. Las comisiones del operador no se registran en la caja.
- Cada cuenta recibe únicamente su moneda: un cobro en dólares no puede registrarse en una cuenta en soles.

**Sobre moneda extranjera**

- El efectivo en dólares se arquea en dólares. No se convierte para el conteo.
- Los totales combinados se expresan en soles al tipo de cambio venta del día de cada cobro. La diferencia entre el tipo de cambio de emisión y el de cobro se muestra en las cobranzas de turnos anteriores.

**Sobre créditos, notas y otros documentos**

- Las ventas al crédito no forman parte de la caja hasta que se cobran.
- Las notas de crédito y débito no generan movimiento de caja por sí mismas. Una devolución en efectivo al cliente se registra como pago sobre la nota de crédito y aparece como egreso.
- Los préstamos bancarios y sus cuotas se administran en Finanzas y no pasan por la caja.
- El reporte *Productos vendidos* muestra mercadería, no dinero: incluye ventas al crédito y no se cuadra con el arqueo.

**Sobre reportes**

- Los reportes se generan por caja. El Consolidado del día agrupa por fecha de apertura.
- Las propinas registradas antes de la versión actual no indican si se cobraron por caja; para ellas el sistema lo deduce del exceso de pago sobre el comprobante.
- Desactivar un reporte en Configuración lo oculta de la pantalla, pero no impide que la aplicación móvil o un enlace guardado lo generen.
- Los usuarios con perfil vendedor ven todos los reportes o ninguno, según la opción de configuración.

---

## 7. Preguntas frecuentes

**El efectivo teórico no coincide con lo que conté. ¿Qué reviso?**
En el Cierre de caja, compare el saldo inicial declarado, los egresos en efectivo (gastos y compras) y las cobranzas de comprobantes anteriores. En el Libro de caja, con la opción *Solo movimientos en efectivo*, revise cada cobro. Los errores más comunes son un gasto pagado de la caja sin registrar y un cobro con Yape registrado como efectivo.

**Cobré con tarjeta y no aparece en el efectivo. ¿Está mal?**
No. La tarjeta no entra al cajón. El cobro figura en *Fondos por destino* y en *Cobros por medio de pago*.

**Vendí al crédito y el total del turno es menor que mis ventas.**
Es correcto. El total del turno es dinero recibido. Las ventas al crédito se informan aparte, en el cierre y en *Créditos y cobranzas*.

**¿Puedo corregir el saldo inicial después de cerrar?**
No. La caja cerrada conserva su arqueo. Registre la diferencia en la siguiente apertura o como ingreso o gasto, según corresponda.

**Anulé una boleta de ayer. ¿Dónde se ve?**
La caja de ayer no cambia. La devolución aparece hoy, en la caja abierta, como *Anulación de una caja anterior*.

**¿Por qué el ticket muestra menos información que el A4?**
El ticket está pensado para el mostrador y prioriza el arqueo. El detalle completo está en el A4 y en el Excel.

---

## 8. Glosario

- **Arqueo:** comparación entre el efectivo teórico y el efectivo contado al cerrar.
- **Efectivo teórico:** lo que debe haber en la caja según el libro: saldo inicial más cobros en efectivo menos pagos en efectivo.
- **Fondos por destino:** dinero del turno que no está en la caja, agrupado por la cuenta, billetera o pasarela donde quedó.
- **Cobranza de crédito:** cobro de un comprobante emitido al crédito.
- **Turno anterior:** comprobante emitido en una caja distinta o antes de la apertura de la caja actual.
- **Libro de caja:** registro único de todos los movimientos de dinero de un turno.
- **Reverso:** movimiento que refleja en la caja abierta la anulación de una operación de una caja cerrada.
