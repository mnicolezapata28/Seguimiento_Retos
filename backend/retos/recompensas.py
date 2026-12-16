from django.utils import timezone
from rest_framework.exceptions import ValidationError

COSTO_PREMIO = 3


def estado_recompensas(reto, hoy=None):
    # Resume el saldo y las condiciones que usa la pantalla de Premios.
    hoy = hoy or timezone.localdate()
    return {
        'monedas': reto.monedas,
        'costo': COSTO_PREMIO,
        'premio': reto.premio,
        'avance_hoy': reto.avances.filter(fecha=hoy, porcentaje__gt=0).exists(),
        'moneda_hoy': bool(reto.ultima_moneda and reto.ultima_moneda >= hoy),
    }


def aplicar_recompensa(reto, datos):
    hoy = timezone.localdate()
    accion = datos['accion']
    if accion == 'guardar-premio':
        reto.premio = datos['premio']
        reto.save(update_fields=['premio', 'actualizado'])
    elif accion == 'ganar':
        # Gana una moneda por reto y por día si tiene un avance de hoy mayor a 0 %.
        estado = estado_recompensas(reto, hoy)
        if estado['moneda_hoy']:
            return estado
        if not estado['avance_hoy']:
            raise ValidationError({'accion': 'Registra un avance de hoy superior a 0 % para ganar la moneda.'})
        reto.monedas += 1
        # Guardar la fecha permite reconocer que la moneda de hoy ya se entregó.
        reto.ultima_moneda = hoy
        reto.save(update_fields=['monedas', 'ultima_moneda', 'actualizado'])
    elif accion == 'canjear':
        # Si el saldo cambió desde que se abrió la pantalla, pide volver a consultarlo.
        if reto.monedas != datos['saldo_esperado']:
            raise ValidationError({'accion': 'El saldo cambió. Vuelve a abrir Premios para actualizarlo.'})
        if not reto.premio or reto.monedas < COSTO_PREMIO:
            raise ValidationError({'accion': 'Elige un premio y reúne tres monedas para canjearlo.'})
        # El premio debe estar guardado y el canje descuenta tres monedas del reto.
        reto.monedas -= COSTO_PREMIO
        reto.save(update_fields=['monedas', 'actualizado'])
    return estado_recompensas(reto, hoy)
