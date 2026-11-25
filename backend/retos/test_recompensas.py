from datetime import timedelta

from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Reto


class RecompensasTests(APITestCase):
    def setUp(self):
        self.hoy = timezone.localdate()
        self.reto = Reto.objects.create(titulo='Leer', fecha_inicio=self.hoy)
        self.url = reverse('reto-recompensas', args=[self.reto.pk])

    def test_moneda_requiere_un_avance_positivo_de_hoy_y_es_unica(self):
        self.reto.avances.create(fecha=self.hoy - timedelta(days=1), descripcion='Ayer', porcentaje=25)
        avance = self.reto.avances.create(fecha=self.hoy, descripcion='Hoy', porcentaje=0)
        self.assertEqual(self.client.post(self.url, {'accion': 'ganar'}).status_code, 400)
        avance.porcentaje = 25
        avance.save(update_fields=['porcentaje'])
        self.assertEqual(self.client.post(self.url, {'accion': 'ganar'}).data['monedas'], 1)
        self.assertEqual(self.client.post(self.url, {'accion': 'ganar'}).data['monedas'], 1)
        self.assertTrue(self.client.get(self.url).data['moneda_hoy'])

    def test_canjear_descontando_tres_monedas(self):
        self.assertEqual(self.client.post(self.url, {'accion': 'canjear', 'saldo_esperado': 0}).status_code, 400)
        self.reto.monedas = 6
        self.reto.save(update_fields=['monedas'])
        canje = {'accion': 'canjear', 'saldo_esperado': 6}
        self.assertEqual(self.client.post(self.url, canje).status_code, 400)
        datos = {'accion': 'guardar-premio', 'premio': 'Ver un episodio'}
        self.assertEqual(self.client.post(self.url, datos).data['premio'], 'Ver un episodio')
        self.assertEqual(self.client.post(self.url, canje).data['monedas'], 3)
        self.assertEqual(self.client.post(self.url, canje).status_code, 400)
        self.assertEqual(self.client.get(self.url).data['monedas'], 3)
