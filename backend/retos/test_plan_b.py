from datetime import date

from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Reto


class PlanBTests(APITestCase):
    def test_el_plan_se_guarda_por_reto_y_puede_vaciarse(self):
        reto = Reto.objects.create(titulo='Leer', fecha_inicio=date(2026, 11, 24))
        otro = Reto.objects.create(titulo='Correr', fecha_inicio=date(2026, 11, 24))
        url = reverse('reto-detail', args=[reto.pk])

        respuesta = self.client.patch(url, {'plan_b': 'Leer cinco páginas'})
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(self.client.get(url).data['plan_b'], 'Leer cinco páginas')
        self.assertFalse(reto.avances.exists())
        otro.refresh_from_db()
        self.assertEqual(otro.plan_b, '')

        self.assertEqual(self.client.patch(url, {'plan_b': 'x' * 201}).status_code, 400)
        self.assertEqual(self.client.patch(url, {'plan_b': ''}).status_code, 200)
        self.assertEqual(self.client.get(url).data['plan_b'], '')
