from django.utils import timezone


def post_payload(post):
    return {
        "slug": post.slug,
        "title": post.title,
        "excerpt": post.excerpt,
        "content": post.body,
        "coverImage": post.cover_image,
        "author": post.author,
        "tags": post.tags,
        "publishedAt": post.published_on.isoformat(),
        "updatedAt": (post.last_published_at or timezone.now()).isoformat(),
    }
