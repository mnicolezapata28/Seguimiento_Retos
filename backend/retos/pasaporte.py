from django.db.models import Max

from .models import SelloReto


def pasaporte_del_reto(reto):
    codigo = SelloReto.Codigo
    obtenidos = set(reto.sellos.values_list('codigo', flat=True))
    mejor_semana = reto.tareas.aggregate(maximo=Max('porcentaje'))['maximo'] or 0
    requisitos = {
        codigo.PRIMER_AVANCE: (reto.avances.exists(), 'Registra un avance en la bitácora.'),
        codigo.MITAD: (mejor_semana >= 50, 'Llega al 50 % en una semana.'),
        codigo.SEMANA_COMPLETA: (mejor_semana >= 100, 'Llega al 100 % en una semana.'),
    }

    return [
        {
            'codigo': clave,
            'nombre': clave.label,
            'requisito': texto,
            'coleccionado': clave in obtenidos,
            'desbloqueado': cumplido or clave in obtenidos,
        }
        for clave, (cumplido, texto) in requisitos.items()
    ]
