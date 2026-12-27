from django.utils import timezone


def cover_image_url(post):
    if post.cover_upload_id:
        return post.cover_upload.get_rendition("width-1600").url
    return post.cover_image


def post_payload(post):
    return {
        "slug": post.slug,
        "title": post.title,
        "excerpt": post.excerpt,
        "content": post.body,
        "coverImage": cover_image_url(post),
        "author": post.author,
        "authorLink": post.author_link,
        "tags": post.tags,
        "publishedAt": post.published_on.isoformat(),
        "updatedAt": (post.last_published_at or timezone.now()).isoformat(),
    }
