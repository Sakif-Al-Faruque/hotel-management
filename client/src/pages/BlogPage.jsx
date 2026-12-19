import Footer from '../components/Footer.jsx';
import Header from '../components/Header.jsx';
import PostCard from '../components/PostCard.jsx';
import { useSite } from '../useSite.js';

const day = (date) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// All posts, or one when there is an id in the address
export default function BlogPage({ id }) {
  const { site, error, load } = useSite();
  const post = site?.posts.find((p) => p.id === id);

  let content = <p role="status">Loading…</p>;
  if (error) content = <p role="status">{error} <button className="text-link" onClick={load}>Try again</button></p>;
  else if (post) {
    content = (
      <article className="post">
        <p className="eyebrow">{[post.tag, day(post.created_at)].filter(Boolean).join(' · ')}</p>
        <h1>{post.title}</h1>
        <p className="post-summary">{post.summary}</p>
        <img src={post.image_url} alt="" />
        <p className="multiline">{post.body}</p>
        <a className="button" href="/blog">All stories</a>
      </article>
    );
  } else if (site && id !== null) {
    content = <><h1>Story not found</h1><p>It may have been removed.</p><a className="button" href="/blog">All stories</a></>;
  } else if (site) {
    content = (
      <>
        <h1>Days to remember</h1>
        {site.posts.length ? <div className="experiences">{site.posts.map((p) => <PostCard key={p.id} post={p} />)}</div> : <p>No stories yet.</p>}
      </>
    );
  }

  return (
    <div id="top">
      <Header solid />
      <main className="blog container">{content}</main>
      <Footer hotel={site?.hotel} />
    </div>
  );
}
