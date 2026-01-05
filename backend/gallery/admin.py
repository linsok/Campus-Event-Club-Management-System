from django.contrib import admin
from .models import GalleryAlbum, GalleryPhoto, PhotoComment, PhotoLike

@admin.register(GalleryAlbum)
class GalleryAlbumAdmin(admin.ModelAdmin):
    list_display = ('title', 'event', 'club', 'status', 'photo_count', 'views', 'created_by')
    list_filter = ('status',)
    search_fields = ('title', 'description', 'event__title', 'club__name')
    readonly_fields = ('created_at', 'updated_at', 'published_at')

@admin.register(GalleryPhoto)
class GalleryPhotoAdmin(admin.ModelAdmin):
    list_display = ('album', 'uploaded_by', 'uploaded_at', 'likes', 'views', 'is_approved')
    list_filter = ('is_approved',)
    search_fields = ('caption', 'album__title', 'uploaded_by__username')
    readonly_fields = ('uploaded_at',)

@admin.register(PhotoComment)
class PhotoCommentAdmin(admin.ModelAdmin):
    list_display = ('photo', 'user', 'created_at')
    search_fields = ('comment', 'user__username', 'photo__caption')
    readonly_fields = ('created_at', 'updated_at')

@admin.register(PhotoLike)
class PhotoLikeAdmin(admin.ModelAdmin):
    list_display = ('photo', 'user', 'created_at')
    search_fields = ('photo__caption', 'user__username')