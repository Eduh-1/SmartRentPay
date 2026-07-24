import django_filters
from .models import Property


class PropertyFilter(django_filters.FilterSet):

    min_rent = django_filters.NumberFilter(
        field_name="units__rent_amount",
        lookup_expr="gte"
    )

    max_rent = django_filters.NumberFilter(
        field_name="units__rent_amount",
        lookup_expr="lte"
    )

    location = django_filters.CharFilter(
        field_name="location",
        lookup_expr="icontains"
    )

    landlord = django_filters.NumberFilter(
        field_name="landlord__id"
    )

    class Meta:
        model = Property
        fields = [
            "location",
            "landlord",
            "min_rent",
            "max_rent",
        ]