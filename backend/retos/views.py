from django.db import transaction
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import mixins, serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.generics import get_object_or_404
from rest_framework.response import Response

from .models import Avance, Reto, SelloReto, TareaSemanal
from .pasaporte import pasaporte_del_reto
from .recompensas import aplicar_recompensa, estado_recompensas
from .semanas import crear_tareas_semanales
from .serializers import (
    AvanceSerializer, ColeccionarSelloSerializer, EstadoRecompensasSerializer,
    RecompensaOperacionSerializer, RetoSerializer, SelloPasaporteSerializer, TareaSemanalSerializer,
)


class RetoViewSet(viewsets.ModelViewSet):
    """Listar, crear, consultar, modificar y eliminar retos."""

    queryset = Reto.objects.all()
    serializer_class = RetoSerializer
    filterset_fields = ['estado']
    search_fields = ['titulo', 'descripcion']
    ordering_fields = ['fecha_inicio', 'titulo', 'estado']

    @transaction.atomic
    def perform_create(self, serializer):
        reto = serializer.save()
        crear_tareas_semanales(reto)

    @extend_schema(
        request=None,
        responses=inline_serializer('SemanasGeneradas', {'creadas': serializers.IntegerField()}),
    )
    @action(detail=True, methods=['post'], url_path='generar-semanas')
    def generar_semanas(self, request, pk=None):
        """Crea las semanas que falten (útil para retos creados antes de esta guía)."""
        creadas = crear_tareas_semanales(self.get_object())
        return Response({'creadas': creadas}, status=status.HTTP_200_OK)

    @extend_schema(responses=SelloPasaporteSerializer(many=True))
    @action(detail=True, methods=['get'])
    def pasaporte(self, request, pk=None):
        return Response(pasaporte_del_reto(self.get_object()))

    @extend_schema(request=ColeccionarSelloSerializer, responses=SelloPasaporteSerializer(many=True))
    @pasaporte.mapping.post
    def coleccionar_sello(self, request, pk=None):
        reto = self.get_object()
        datos = ColeccionarSelloSerializer(data=request.data)
        datos.is_valid(raise_exception=True)
        codigo = datos.validated_data['codigo']
        sello = next(s for s in pasaporte_del_reto(reto) if s['codigo'] == codigo)
        if not sello['desbloqueado']:
            raise serializers.ValidationError({'codigo': 'Todavía no cumples el requisito de este sello.'})
        SelloReto.objects.get_or_create(reto=reto, codigo=codigo)
        return Response(pasaporte_del_reto(reto))

    @extend_schema(responses=EstadoRecompensasSerializer)
    @action(detail=True, methods=['get'])
    def recompensas(self, request, pk=None):
        return Response(estado_recompensas(self.get_object()))

    @extend_schema(request=RecompensaOperacionSerializer, responses=EstadoRecompensasSerializer)
    @recompensas.mapping.post
    @transaction.atomic
    def modificar_recompensas(self, request, pk=None):
        reto = get_object_or_404(self.get_queryset().select_for_update(), pk=pk)
        self.check_object_permissions(request, reto)
        operacion = RecompensaOperacionSerializer(data=request.data)
        operacion.is_valid(raise_exception=True)
        return Response(aplicar_recompensa(reto, operacion.validated_data))


class AvanceViewSet(viewsets.ModelViewSet):
    """Listar, crear, consultar, modificar y eliminar avances."""

    queryset = Avance.objects.select_related('reto')
    serializer_class = AvanceSerializer
    filterset_fields = ['reto']
    ordering_fields = ['fecha', 'porcentaje']


class TareaSemanalViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Consultar y actualizar tareas semanales. Se crean solas; no se borran."""

    queryset = TareaSemanal.objects.select_related('reto')
    serializer_class = TareaSemanalSerializer
    filterset_fields = ['reto', 'semana']
    ordering_fields = ['semana']
    pagination_class = None
