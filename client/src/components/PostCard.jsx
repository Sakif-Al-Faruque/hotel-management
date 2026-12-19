export default function PostCard({ post }) {
  return (
    <article>
      <img src={post.image_url} alt="" loading="lazy" />
      <div>
        {post.tag && <p className="eyebrow">{post.tag}</p>}
        <h3><a href={`/blog/${post.id}`}>{post.title}</a></h3>
        <p>{post.summary}</p>
      </div>
    </article>
  );
}
