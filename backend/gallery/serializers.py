from rest_framework import serializers
from .models import GalleryAlbum, GalleryPhoto, PhotoComment, PhotoLike
from accounts.serializers import UserSerializer
from events.serializers import EventSerializer
from clubs.serializers import ClubSerializer

class GalleryAlbumSerializer(serializers.ModelSerializer):
    event = EventSerializer(read_only=True)
    event_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    club = ClubSerializer(read_only=True)
    club_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    created_by = UserSerializer(read_only=True)
    
    class Meta:
        model = GalleryAlbum
        fields = '__all__'
        read_only_fields = ('photo_count', 'views', 'likes', 'created_at', 'updated_at', 'published_at')

class GalleryPhotoSerializer(serializers.ModelSerializer):
    album = GalleryAlbumSerializer(read_only=True)
    album_id = serializers.IntegerField(write_only=True)
    uploaded_by = UserSerializer(read_only=True)
    approved_by = UserSerializer(read_only=True)
    
    class Meta:
        model = GalleryPhoto
        fields = '__all__'
        read_only_fields = ('uploaded_at', 'views', 'likes', 'approved_at')

class PhotoCommentSerializer(serializers.ModelSerializer):
    photo = GalleryPhotoSerializer(read_only=True)
    photo_id = serializers.IntegerField(write_only=True)
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = PhotoComment
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

class PhotoLikeSerializer(serializers.ModelSerializer):
    photo = GalleryPhotoSerializer(read_only=True)
    photo_id = serializers.IntegerField(write_only=True)
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = PhotoLike
        fields = '__all__'
        read_only_fields = ('created_at',)