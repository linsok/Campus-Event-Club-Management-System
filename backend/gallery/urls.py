from django.urls import path
from . import views

urlpatterns = [
    # Albums
    path('albums/', views.GalleryAlbumListView.as_view(), name='gallery-album-list'),
    path('albums/<int:pk>/', views.GalleryAlbumDetailView.as_view(), name='gallery-album-detail'),
    
    # Photos
    path('albums/<int:album_id>/photos/', views.GalleryPhotoListView.as_view(), name='gallery-photo-list'),
    
    # Comments
    path('photos/<int:photo_id>/comments/', views.PhotoCommentListView.as_view(), name='photo-comment-list'),
    
    # Likes
    path('photos/<int:photo_id>/like/', views.LikePhotoView.as_view(), name='like-photo'),
]