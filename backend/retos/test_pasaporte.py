from datetime import date

from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Reto, SelloReto


class PasaporteTests(APITestCase):
    def setUp(self):
        self.reto = Reto.objects.create(titulo='Leer', fecha_inicio=date(2026, 11, 18))
        self.url = reverse('reto-pasaporte', args=[self.reto.pk])

    def test_rechaza_sellos_bloqueados_y_colecciona_una_sola_vez(self):
        codigo = SelloReto.Codigo.PRIMER_AVANCE
        self.assertEqual(self.client.post(self.url, {'codigo': codigo}).status_code, 400)
        self.reto.avances.create(fecha=date(2026, 11, 18), descripcion='Leí unas páginas', porcentaje=10)

        for _ in range(2):
            respuesta = self.client.post(self.url, {'codigo': codigo})
            self.assertEqual(respuesta.status_code, 200)
            self.assertTrue(respuesta.data[0]['coleccionado'])

        self.assertEqual(self.reto.sellos.count(), 1)
        self.assertTrue(self.client.get(self.url).data[0]['coleccionado'])

    def test_los_sellos_de_porcentaje_se_desbloquean_por_semana(self):
        tarea = self.reto.tareas.create(
            semana=7, fecha_inicio=date(2026, 11, 16), fecha_fin=date(2026, 11, 22), porcentaje=50,
        )
        lista = self.client.get(self.url).data
        self.assertTrue(lista[1]['desbloqueado'])
        self.assertFalse(lista[2]['desbloqueado'])

        tarea.porcentaje = 100
        tarea.save(update_fields=['porcentaje'])
        respuesta = self.client.post(self.url, {'codigo': SelloReto.Codigo.SEMANA_COMPLETA})
        self.assertEqual(respuesta.status_code, 200)
        self.assertTrue(respuesta.data[2]['coleccionado'])
