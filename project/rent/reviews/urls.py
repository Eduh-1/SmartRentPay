from django.urls import path
from .views import ReviewViewSet

review_list = ReviewViewSet.as_view({
    "get": "list",
    "post": "create"
})

review_detail = ReviewViewSet.as_view({
    "get": "retrieve",
    "put": "update",
    "delete": "destroy"
})

urlpatterns = [
    path("<int:property_id>/reviews/", review_list),
    path("<int:property_id>/reviews/<int:pk>/", review_detail),
]
