---
title: Vender a un agente de retención del IGV
sidebar_label: Retención del IGV
description: "Emite facturas a clientes que son agentes de retención: el sistema calcula el 3 % que tu cliente retiene y te cobra solo el resto."
sidebar_position: 9
last_update: 2026-11-12
version: Pro 9 (v9.5)
---

# <i class="ti ti-receipt-tax"></i> Vender a un agente de retención del IGV

Algunas empresas grandes son **agentes de retención**: SUNAT las designa para que, al pagarte una factura de más de S/ 700, se queden con el **3 %** del total y lo paguen ellas a SUNAT. Tu cliente te paga el resto y te entrega un comprobante de retención, que te sirve para descontar ese monto de tu IGV.

Por ejemplo, una factura de **S/ 996.00** a **Minera Santa Rosa S.A.A.**: la minera retiene **S/ 29.88** y te paga **S/ 966.12**.

:::info Antes de empezar
- En la ficha del cliente, marca **Es agente de retención**: mira [Clientes](/docs/app/clientes/clientes#2-completa-los-datos-avanzados). Así la retención se activa sola al elegirlo.
- Revisa el porcentaje (paso 1).
:::

---

## <i class="ti ti-settings"></i> 1. Revisa el porcentaje de retención

Haz clic en **Configuración y más** en el menú lateral y abre [Configuración avanzada](/docs/app/configuracion/empresa/configuracion-avanzada). En la pestaña **Contable**, tarjeta **Impuestos y Tributación**:

<img class="only-light" src="img/ret-config.png" alt="Pestaña Contable de Configuración avanzada, tarjeta Impuestos y Tributación, con Porcentaje retención IGV en 3 (1)">
<img class="only-dark" src="img/ret-config-dark.png" alt="Pestaña Contable de Configuración avanzada, tarjeta Impuestos y Tributación, con Porcentaje retención IGV en 3 (1)">

1. **Porcentaje retención IGV:** Hoy es `3`. Se guarda al cambiarlo.

---

## <i class="ti ti-file-invoice"></i> 2. Emite la factura

En [Nuevo Comprobante](/docs/app/ventas/emitir-boleta-o-factura), elige **FACTURA ELECTRÓNICA**, el cliente agente de retención y los productos:

<img class="only-light" src="img/ret-comprobante.png" alt="Factura a Minera Santa Rosa S.A.A. con 40 Arroz Costeño Extra 5 kg (1), Importe total S/ 996.00 (2), M. retención (3%) de S/ 29.88 (3), Total a pagar S/ 966.12 (4) y el pago por S/ 966.12 (5)">
<img class="only-dark" src="img/ret-comprobante-dark.png" alt="Factura a Minera Santa Rosa S.A.A. con 40 Arroz Costeño Extra 5 kg (1), Importe total S/ 996.00 (2), M. retención (3%) de S/ 29.88 (3), Total a pagar S/ 966.12 (4) y el pago por S/ 966.12 (5)">

1. **Productos:** Por ejemplo, 40 **Arroz Costeño Extra 5 kg** a S/ 24.90.
2. **Importe total:** El total de la factura, con IGV: S/ 996.00.
3. **M. retención (3%):** Lo que retiene tu cliente: S/ 29.88. Se calcula sobre lo gravado.
4. **Total a pagar:** Lo que te paga tu cliente: S/ 966.12.
5. **Monto:** El pago se registra por lo que recibes, no por el total.

Pulsa **Generar**. La factura sale con el importe total y, al final, la **Información de la retención**: el valor total, el porcentaje y el monto retenido.

### Activa o quita la retención a mano

La retención está en **Información adicional**, arriba a la derecha:

<img class="only-light" src="img/ret-informacion.png" alt="Ventana Información Adicional con ¿Tiene retención de igv? activado (1)">
<img class="only-dark" src="img/ret-informacion-dark.png" alt="Ventana Información Adicional con ¿Tiene retención de igv? activado (1)">

1. **¿Tiene retención de igv?:** Aparece con cualquier cliente con RUC. Actívalo si tu cliente es agente de retención y no lo marcaste en su ficha, o apágalo si esta venta no lleva retención.

:::note Nota
- La retención solo se aplica si el importe total pasa de **S/ 700** (o su equivalente en dólares). Por debajo, el interruptor queda activado, pero no se descuenta nada.
- Si la factura es de **Operación Sujeta a Detracción**, el sistema quita la retención: las dos no van juntas. Mira [Detracción](/docs/app/ventas/casos-especiales/detraccion).
- Si la venta no tiene productos gravados (solo exonerados o inafectos), no hay retención.
:::

---

## <i class="ti ti-help-circle"></i> Preguntas frecuentes

**No veo ¿Tiene retención de igv?**
Solo aparece con clientes con RUC. Con DNI o en una boleta no hay retención.

**¿Dónde veo lo que me falta cobrar?**
La factura queda cobrada por lo que recibiste. La retención la sustenta el comprobante de retención que te entrega tu cliente.
