from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from .models import GalleryAlbum, GalleryPhoto, PhotoComment, PhotoLike
from .serializers import GalleryAlbumSerializer, GalleryPhotoSerializer, PhotoCommentSerializer, PhotoLikeSerializer
from accounts.permissions import IsOrganizerOrAdmin

class GalleryAlbumListView(generics.ListCreateAPIView):
    queryset = GalleryAlbum.objects.filter(status='published')
    serializer_class = GalleryAlbumSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['event', 'club']
    search_fields = ['title', 'description']
    
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsOrganizerOrAdmin()]

class GalleryAlbumDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = GalleryAlbum.objects.all()
    serializer_class = GalleryAlbumSerializer
    permission_classes = [permissions.IsAuthenticated, IsOrganizerOrAdmin]

class GalleryPhotoListView(generics.ListCreateAPIView):
    serializer_class = GalleryPhotoSerializer
    permission_classes = [permissions.IsAuthenticated, IsOrganizerOrAdmin]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['album', 'is_approved']
    
    def get_queryset(self):
        album_id = self.kwargs.get('album_id')
        return GalleryPhoto.objects.filter(album_id=album_id)
    
    def perform_create(self, serializer):
        album_id = self.kwargs.get('album_id')
        serializer.save(album_id=album_id, uploaded_by=self.request.user)

class PhotoCommentListView(generics.ListCreateAPIView):
    serializer_class = PhotoCommentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        photo_id = self.kwargs.get('photo_id')
        return PhotoComment.objects.filter(photo_id=photo_id)
    
    def perform_create(self, serializer):
        photo_id = self.kwargs.get('photo_id')
        serializer.save(photo_id=photo_id, user=self.request.user)

class LikePhotoView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, photo_id):
        try:
            photo = GalleryPhoto.objects.get(id=photo_id)
            like, created = PhotoLike.objects.get_or_create(
                photo=photo,
                user=request.user
            )
            
            if not created:
                like.delete()
                photo.likes -= 1
                message = 'Like removed'
            else:
                photo.likes += 1
                message = 'Photo liked'
            
            photo.save()
            
            return Response({'message': message, 'likes': photo.likes})
        except GalleryPhoto.DoesNotExist:
            return Response({'error': 'Photo not found'}, status=status.HTTP_404_NOT_FOUND)