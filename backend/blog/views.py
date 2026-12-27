from rest_framework import status
from rest_framework.views import APIView

from core.utils.api_response import error_response, success_response

from .api import post_payload
from .models import BlogPost


class PostListView(APIView):
    def get(self, request):
        return success_response(data={"posts": [post_payload(post) for post in BlogPost.objects.filter(live=True)]})


class PostDetailView(APIView):
    def get(self, request, slug):
        post = BlogPost.objects.filter(live=True, slug=slug).first()
        if not post:
            return error_response("Post not found.", code=status.HTTP_404_NOT_FOUND)
        return success_response(data={"post": post_payload(post)})
